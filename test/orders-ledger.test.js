'use strict';

var assert = require('node:assert/strict');
var test = require('node:test');
var dates = require('../lib/dates');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');
var ledger = require('../lib/ledger');

test('order dates normalize to sortable keys and fiscal years', function () {
  assert.equal(dates.normalizeDateKey('28/12/2021'), '2021-12-28');
  assert.equal(dates.normalizeDateKey('2022-01-30'), '2022-01-30');
  assert.equal(dates.getFiscalYear('15/03/2022'), 'FY21-22');
});

test('orders sort newest first and date filters use calendar order', function () {
  var db = {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1004, date: '30/01/2022' },
      { id: 1008, date: '15/03/2022' }
    ]
  };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1008, 1004, 1001]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-02-28' })
    .map(function (order) { return order.id; }), [1004]);
});

test('settlement amount strings are added numerically to the Khata balance', function () {
  var db = {
    customers: [{
      id: 1,
      name: 'Test Customer',
      openingBalance: 200,
      totalBilled: 1000,
      totalSettled: 500
    }],
    nextSettlementId: 501,
    settlements: []
  };

  var result = ledger.recordSettlement(db, 1, '500', 'upi', '');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1000);
  assert.equal(result.customer.balance, 200);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.customer.totalSettled, 'number');
});

test('the last sellable unit can be sold after reservations are excluded', function () {
  var products = [
    { id: 6, name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 },
    { id: 11, name: 'Byadgi Chilli Powder', stock: 4, reserved: 3 }
  ];

  assert.deepEqual(inventory.check(products, [
    { id: 6, qty: 1 },
    { id: 11, qty: 1 }
  ]), { ok: true });
});

test('cancelling an order restores physical stock by its item IDs', function () {
  var db = {
    products: [
      { id: 6, stock: 1, reserved: 0 },
      { id: 4, stock: 20, reserved: 4 }
    ],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 6, qty: 2 }, { id: 4, qty: 2 }]
    }]
  };

  var result = orders.cancel(db, 1007, 'Test cancellation');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(db.products[0].stock, 3);
  assert.equal(db.products[1].stock, 22);
  assert.equal(db.products[1].reserved, 4);
});
