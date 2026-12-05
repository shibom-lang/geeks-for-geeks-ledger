'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, name, hsn, price, qty, gstRate) {
  var result = {
    id: id,
    name: name,
    sku: 'SKU-' + id,
    hsn: hsn,
    price: price,
    qty: qty
  };
  if (gstRate !== undefined) result.gstRate = gstRate;
  return result;
}

function calculate(items, coupon) {
  var order = { items: items, coupon: coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(items, coupon)
  };
}

function totals(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  };
}

test('CURRENT BEHAVIOUR: #1001 uses supplied 5% and 12% rates without a coupon', function () {
  var items = [
    item(1, 'Rice', '1006', 640, 1, 5),
    item(6, 'Ghee', '0405', 450, 1, 12)
  ];
  var result = calculate(items, '');

  assert.deepEqual(totals(result.invoice), {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176
  });
  assert.deepEqual(result.invoice.rows.map(function (row) {
    return { gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), [
    { gstPercent: 5, lineTax: 32 },
    { gstPercent: 12, lineTax: 54 }
  ]);
});

test('CURRENT BEHAVIOUR: #1002 applies SAVE10 to subtotal before GST', function () {
  var items = [
    item(1, 'Rice', '1006', 640, 1, 5),
    item(4, 'Sunflower oil', '1512', 190, 2, 5)
  ];
  var result = calculate(items, 'SAVE10');

  assert.deepEqual(totals(result.invoice), {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9
  });
  assert.equal(result.checkout.discount, 102);
  assert.equal(result.checkout.tax, 45.9);
});

test('CURRENT BEHAVIOUR: #1004 applies the SAVE10 cap before GST', function () {
  var items = [item(5, 'Groundnut oil', '1508', 1120, 2, 5)];
  var result = calculate(items, 'SAVE10');

  assert.deepEqual(totals(result.invoice), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
  assert.deepEqual(totals(result.checkout), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008 has matching totals for 18% items without a coupon', function () {
  var items = [
    item(8, 'Tea', '0902', 140, 1, 18),
    item(12, 'Kokum concentrate', '2106', 180, 2, 18)
  ];
  var result = calculate(items, '');

  assert.deepEqual(totals(result.invoice), {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590
  });
});

test('CHECKOUT PARITY: invoice matches HSN-based checkout totals and line GST', async function (t) {
  var cases = [
    {
      name: '#1001 (5% and 12%, no coupon)',
      items: [item(1, 'Rice', '1006', 640, 1), item(6, 'Ghee', '0405', 450, 1)],
      coupon: ''
    },
    {
      name: '#1002 (SAVE10)',
      items: [item(1, 'Rice', '1006', 640, 1), item(4, 'Sunflower oil', '1512', 190, 2)],
      coupon: 'SAVE10'
    },
    {
      name: '#1004 (SAVE10 cap)',
      items: [item(5, 'Groundnut oil', '1508', 1120, 2)],
      coupon: 'SAVE10'
    },
    {
      name: '#1008 (18%, no coupon)',
      items: [item(8, 'Tea', '0902', 140, 1), item(12, 'Kokum concentrate', '2106', 180, 2)],
      coupon: ''
    }
  ];

  for (var i = 0; i < cases.length; i++) {
    await t.test(cases[i].name, function () {
      var result = calculate(cases[i].items, cases[i].coupon);
      assert.deepEqual(totals(result.invoice), totals(result.checkout));
      assert.deepEqual(result.invoice.rows.map(function (row) {
        return { gstPercent: row.gstPercent, lineTax: row.lineTax };
      }), result.checkout.lines.map(function (line) {
        return { gstPercent: line.gstPercent, lineTax: line.tax };
      }));
    });
  }
});
