// Run from the package root with Java 11 jjs. Independent checked-long oracle
// for GP.01-GP.03, GP.05 and the P7.08 portability check. No game or file writes.
load("core/gp.js");
(function () {
    "use strict";
    var Long = Java.type("java.lang.Long");
    var Exact = Java.type("java.lang.Math");
    var BigInteger = Java.type("java.math.BigInteger");
    var add = Exact["addExact(long,long)"];
    var subtract = Exact["subtractExact(long,long)"];
    var multiply = Exact["multiplyExact(long,long)"];
    var cap = Long.parseLong("100000000000000"), unit = Long.parseLong("1");
    var report = {ok:true, vectors:0, invalid:0, products:0, longOverflows:0, audit:""};
    function verify(ok, message) { if (!ok) { throw new Error(message); } }
    function checked(text) {
        if (typeof text !== "string" || !/^(0|[1-9][0-9]{0,14})$/.test(text)) { return null; }
        var v = Long.parseLong(text);
        return v <= cap ? v : null;
    }
    function javaCost(a, qty, fees) {
        var n;
        try {
            n = add(multiply(checked(a), Long.parseLong(qty)), checked(fees));
        } catch (error) {
            verify(error instanceof java.lang.ArithmeticException, "unexpected Java exception " + error);
            report.longOverflows++;
            return null;
        }
        // Only values that pass the cap are converted back to ES5 numbers.
        return n > cap ? null : Number(n);
    }
    ["player", "bot"].forEach(function (kind) {
        ["0","1","2147483647","2147483648","99999999999999","100000000000000"].forEach(function (text) {
            var n = checked(text);
            verify(n !== null && LWGP.parse(text) === Number(n), "input " + text);
            var s = LWGP.create([{id:"A", kind:kind, pouch:text}]);
            ["credit","debit"].forEach(function (type) {
                var expected = type === "credit" ? add(n, unit) : subtract(n, unit);
                var accepted = expected >= 0 && expected <= cap;
                var r = LWGP.apply(s, {id:"coin",actor:"A",type:type,rev:0,amount:"1"});
                verify(r.ok === accepted, type + " " + text);
                var roundTrip = LWGP.restore(LWGP.save(r.state));
                var actual = roundTrip.actors.A.pouch;
                verify(actual === Number(accepted ? expected : n), "round trip " + text);
                verify(LWGP.canSpend(actual, 1, 0) === (actual > 0), "reserve " + text);
                report.vectors++;
            });
        });
    });
    [""," 1","+1","-1","-0","00","1.25","1e2","100000000000001","9223372036854775808"].forEach(function (bad) {
        verify(checked(bad) === null && LWGP.parse(bad) === null, "malformed input " + bad);
        report.invalid++;
    });
    [["1","2147483647","1"],["1000000000","100000","0"],["1000000000","100000","1"],
        ["99999999999999","1","1"],["100000000000000","1","1"],["2147483647","2147483647","0"],
        ["100000000000000","2147483647","0"]].forEach(function (p) {
        var expected = javaCost(p[0], p[1], p[2]);
        verify(LWGP.product(p[0], Number(p[1]), p[2]) === expected, "product " + p.join(" "));
        report.products++;
    });
    verify(report.longOverflows === 1, "expected exactly one signed long overflow");
    // GP.03 cycles through CAP - (index % 13). Sum 7,692 full cycles plus four
    // terms using independent arbitrary-width Java integers, without a large VM loop.
    var cycle = [], wide = BigInteger.ZERO, tail = BigInteger.ZERO;
    for (var i = 0; i < 13; i++) {
        var value = subtract(cap, i);
        cycle.push(Number(value));
        var part = BigInteger.valueOf(value);
        wide = wide.add(part);
        if (i < 4) { tail = tail.add(part); }
    }
    verify(LWGP.aggregate(cycle) === String(wide.toString()), "cycle sum");
    report.audit = String(wide.multiply(BigInteger.valueOf(7692)).add(tail).toString());
    verify(report.audit === "9999999999999400018", "aggregate");
    print(JSON.stringify(report));
}());
