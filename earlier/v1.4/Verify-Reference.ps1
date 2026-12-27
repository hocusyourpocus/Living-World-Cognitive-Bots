# Standalone reference checks. No file in a game installation is opened for writing.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Game,
    [Parameter(Mandatory)][string]$Jjs,
    [string]$Extracts
)
$ErrorActionPreference='Stop'
$gameRoot=(Resolve-Path -LiteralPath $Game).Path
$engine=(Resolve-Path -LiteralPath $Jjs).Path
$node=(Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$reference=Join-Path $gameRoot 'server.jar'
if ($Extracts) { $Extracts=(Resolve-Path -LiteralPath $Extracts).Path }
$parent=[IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$run=Join-Path $parent ('LW14-test-'+[guid]::NewGuid().ToString('N'))
$null=New-Item -ItemType Directory -Path $run
$private=Join-Path $run 'dev'
$cache=Join-Path $private 'cache'
$null=New-Item -ItemType Directory -Path $private,$cache
function Invoke-Lw14Node {
    param([string[]]$Arguments)
    & $node @Arguments
    if ($LASTEXITCODE -ne 0) { throw 'Independent check failed' }
}
Push-Location -LiteralPath $run
try {
    foreach($name in @('src','tools','tests','test.cjs')){
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $run -Recurse
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive=[IO.Compression.ZipFile]::OpenRead($reference)
    try {
        $inputs=@{'local/livingworld/Autonomy11.js'='base.js';'core/game/system/command/sets/LocalEconomy.class'='base.class'}
        foreach($name in $inputs.Keys){
            $entry=$archive.GetEntry($name)
            if(!$entry){ throw "Missing reference $name" }
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $private $inputs[$name]))
        }
    }finally{ $archive.Dispose() }
    $args14=@('tools/reference.cjs')
    if($Extracts){$args14+=$Extracts}
    Invoke-Lw14Node -Arguments $args14
    Invoke-Lw14Node -Arguments @('tools/compose.cjs','--scratch')
    Invoke-Lw14Node -Arguments @('tools/extract.cjs')
    Invoke-Lw14Node -Arguments @('test.cjs','--reference')
    Get-ChildItem -LiteralPath (Join-Path $gameRoot 'data\cache') -Filter 'main_file_cache.*' -File |
        Copy-Item -Destination $cache
    Copy-Item -LiteralPath (Join-Path $gameRoot 'data\configs\interface_configs.json') -Destination (Join-Path $private 'nullinterface_configs.json')
    Push-Location -LiteralPath $private
    try {
        $result=& $engine '-J-XX:ActiveProcessorCount=1' '-J-Xmx256m' "-J-Duser.home=$private" "-J-Dlw14.cache=$cache" -cp $reference '../tests/native.js'
        $exitCode=$LASTEXITCODE
        $result
        if ($exitCode -ne 0 -or !($result -match '^PASS 100 paired native') -or
            !($result -match '^PASS native production') -or !($result -match '^PASS native Fishing and Cooking 1-99') -or
            !($result -match '^PASS native containers') -or !($result -match '^PASS native recipe actions')){
            throw 'Java checks did not finish'
        }
    }finally{ Pop-Location }
}finally{
    Pop-Location
    # Only the fresh, self-created temp directory is eligible for cleanup.
    $full=(Resolve-Path -LiteralPath $run).Path
    if($full -eq $run -and (Split-Path $full -Parent) -eq $parent.TrimEnd('\') -and
       (Split-Path $full -Leaf) -match '^LW14-test-[a-f0-9]{32}$' -and
       !((Get-Item -LiteralPath $full -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)){
        Remove-Item -LiteralPath $full -Recurse -Force
    }
}
