param([string]$Jjs=$env:LW16_JJS)
$ErrorActionPreference='Stop'
if (-not $Jjs) {$Jjs=(Get-Command 'jjs.exe' -CommandType Application).Source}
if (-not (Test-Path -LiteralPath $Jjs -PathType Leaf)) { throw 'Provide the local Java 11 jjs executable with -Jjs.' }
$root=$PSScriptRoot
$dir=Join-Path ([IO.Path]::GetTempPath()) ('LW16-proof-'+[Guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($dir)
$before=@($env:TEMP,$env:TMP,$env:LW16_JJS,$env:LW16_BASELINE)
function Invoke-IndependentSuite([string]$Folder,[string[]]$Flags) {
 Push-Location -LiteralPath $Folder
 try {
  & node --max-old-space-size=256 --single-threaded --expose-gc test.cjs @Flags
  if ($LASTEXITCODE -ne 0) {throw 'Independent run failed. Inspect failure.json.'}
 } finally {Pop-Location}
}
try {
 $env:TEMP=$dir
 $env:TMP=$dir
 $env:LW16_JJS=$Jjs
 Write-Output "Independent work folder $dir"
 $source=Join-Path $dir 'source'
 $archive=Join-Path $dir 'source.zip'
 $rebuild=Join-Path $dir 'rebuilt'
 [void][IO.Directory]::CreateDirectory($source)
 foreach($f in @('test.cjs','demo.cjs','core','tests','fixtures','docs','tools')){
  Copy-Item -LiteralPath (Join-Path $root $f) -Destination $source -Recurse
 }
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 [IO.Compression.ZipFile]::CreateFromDirectory($source,$archive)
 Invoke-IndependentSuite -Folder $source -Flags @('--suite','isolation,mind,pilot,rhythm,experience,groups,history,gp,scale,review')
 $first=@(Get-ChildItem -LiteralPath $dir -Directory -Filter 'LW16-run-*')
 if ($first.Count -ne 1) {throw 'Ambiguous first run'}
 $env:LW16_BASELINE=Join-Path $first[0].FullName 'results.json'
 [IO.Compression.ZipFile]::ExtractToDirectory($archive,$rebuild)
 Invoke-IndependentSuite -Folder $rebuild -Flags @()
 Write-Output "Clean reproduction complete. Review both LW16-run folders in $dir"
} finally {
 $env:TEMP=$before[0]
 $env:TMP=$before[1]
 $env:LW16_JJS=$before[2]
 $env:LW16_BASELINE=$before[3]
}
