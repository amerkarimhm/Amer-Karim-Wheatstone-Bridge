import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const W = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the fourth resistance that balances the bridge", () => {
  close(W.unknownFromBridge(10, 20, 30), 60);
  close(W.unknownFromBridge(100, 50, 50), 25);
});

test("a metre bridge reading", () => {
  close(W.metreBridge(2, 40, 60), 3);
  close(W.metreBridge(5, 50, 50), 5);
  const reading = W.metreBridgeReading(2, 40, 60);
  assert.equal(reading.unknown, 3);
  assert.equal(reading.lengthBox, 60);
  assert.throws(() => W.metreBridge(2, 40, 50), /100 سم/);
});

test("swapping the two sides and taking the geometric mean", () => {
  close(W.fromSwappedReadings(2, 3), Math.sqrt(6));
  close(W.fromSwappedReadings(4, 4), 4);
});

test("the potentiometer compares two emfs by length", () => {
  close(W.potentiometer(1.5, 40, 60), 2.25);
  close(W.potentiometer(2, 50, 50), 2);
});

test("the internal resistance from the fall in balance length", () => {
  close(W.internalResistance(10, 80, 40), 10);
  close(W.internalResistance(5, 75, 50), 2.5);
  assert.throws(() => W.internalResistance(10, 40, 80), /أقل من الطول/);
});

test("whether the bridge is balanced and which way the needle throws", () => {
  const balanced = W.balance(10, 20, 30, 60);
  assert.equal(balanced.balanced, true);
  assert.equal(balanced.galvanometer, "no deflection");
  const off = W.balance(10, 20, 30, 50); // 0.50 against 0.60: the second pair wins
  assert.equal(off.balanced, false);
  assert.equal(off.galvanometer, "towards the second pair");
  assert.ok(off.offBy > 0.1);
  const other = W.balance(10, 20, 30, 80); // 0.50 against 0.375: the first pair wins
  assert.equal(other.galvanometer, "towards the first pair");
});

test("what is refused", () => {
  assert.throws(() => W.unknownFromBridge(0, 20, 30), /الأولى/);
  assert.throws(() => W.metreBridge(-2, 40, 60), /الصندوق/);
  assert.throws(() => W.potentiometer(1.5, 0, 60), /طويل الجهد القياسي|لازم يكون أكبر من صفر/);
  assert.throws(() => W.balance(10, 20, 30, 0), /الرابعة/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.WheatstoneBridge, "object");
  assert.equal(context.WheatstoneBridge.metreBridge(2, 40, 60), 3);
});