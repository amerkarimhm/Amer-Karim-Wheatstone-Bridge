// Amer Karim Wheatstone Bridge - the metre bridge, the potentiometer, and the errors each one hides (no DOM)
(function (root) {
  'use strict';

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // The bridge balances when the two ratios are equal. This is the fourth resistance that balances it.
  function unknownFromBridge(r1, r2, r3) {
    return positive(r2, 'المقاومة الثانية') * positive(r3, 'المقاومة الثالثة') / positive(r1, 'المقاومة الأولى');
  }

  // The metre bridge: the unknown over the box resistance is the length on one side over the length on the other.
  function metreBridge(boxResistance, lengthUnknown, lengthBox) {
    var a = positive(lengthUnknown, 'طول سلك المقاومة المجهولة');
    var b = positive(lengthBox, 'طول سلك صندوق المقاومات');
    if (Math.abs(a + b - 100) > 1e-6) throw new Error('طولي السلك لازم يكونوا 100 سم مع بعض');
    return positive(boxResistance, 'مقاومة الصندوق') * b / a;
  }

  // Swapping the unknown and the box gives a second reading; the true value is the geometric mean of the
  // two, which cancels the end error of the wire.
  function fromSwappedReadings(first, second) {
    return Math.sqrt(positive(first, 'القراءة الأولى') * positive(second, 'القراءة الثانية'));
  }

  // The potentiometer compares two emfs by the lengths that balance them.
  function potentiometer(standardEmf, lengthStandard, lengthUnknown) {
    return positive(standardEmf, 'الجهد القياسي') *
      positive(lengthUnknown, 'طول الجهد المجهول') / positive(lengthStandard, 'طول الجهد القياسي');
  }

  // The internal resistance of a cell from the potentiometer: the balance length falls from l1 open to l2
  // when the cell is shunted by R, and r = R (l1 - l2) / l2.
  function internalResistance(shuntR, lengthOpen, lengthShunted) {
    var r = positive(shuntR, 'المقاومة الموازية');
    var l1 = positive(lengthOpen, 'الطول بدون مقاومة');
    var l2 = positive(lengthShunted, 'الطول مع المقاومة');
    if (l2 >= l1) throw new Error('الطول مع المقاومة لازم يكون أقل من الطول بدونها');
    return r * (l1 - l2) / l2;
  }

  // Is the bridge in balance, and if not, which way does the galvanometer throw?
  function balance(r1, r2, r3, r4, tolerance) {
    var a = positive(r1, 'المقاومة الأولى');
    var b = positive(r2, 'المقاومة الثانية');
    var c = positive(r3, 'المقاومة الثالثة');
    var d = positive(r4, 'المقاومة الرابعة');
    var tol = tolerance === undefined ? 0.01 : Number(tolerance);
    var left = a / b, right = c / d;
    var off = Math.abs(left - right) / Math.max(left, right);
    return {
      balanced: off <= tol,
      leftRatio: left,
      rightRatio: right,
      offBy: off,
      // the side with the larger ratio pulls the galvanometer towards it
      galvanometer: off <= tol ? 'no deflection' : (left > right ? 'towards the first pair' : 'towards the second pair')
    };
  }

  // The whole metre bridge reading in one object.
  function metreBridgeReading(boxResistance, lengthUnknown, lengthBox) {
    var unknown = metreBridge(boxResistance, lengthUnknown, lengthBox);
    return {
      boxResistance: positive(boxResistance, 'مقاومة الصندوق'),
      lengthUnknown: positive(lengthUnknown, 'طول سلك المقاومة المجهولة'),
      lengthBox: positive(lengthBox, 'طول سلك صندوق المقاومات'),
      unknown: unknown
    };
  }

  var api = {
    unknownFromBridge: unknownFromBridge,
    metreBridge: metreBridge,
    metreBridgeReading: metreBridgeReading,
    fromSwappedReadings: fromSwappedReadings,
    potentiometer: potentiometer,
    internalResistance: internalResistance,
    balance: balance
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.WheatstoneBridge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);