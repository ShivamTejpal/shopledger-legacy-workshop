var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function makeProduct(id, sku, stock, reserved) {
  return {
    id: id,
    sku: sku,
    name: sku,
    stock: stock,
    reserved: reserved
  };
}

test('allows sale of the exact remaining sellable quantity for DRY-001', function () {
  var dry = makeProduct(6, 'DRY-001', 1, 0);

  assert.equal(inventory.getSellableStock(dry), 1);
  assert.deepEqual(inventory.check([dry], [{ id: 6, qty: 1 }]), { ok: true });
  inventory.reserve([dry], [{ id: 6, qty: 1 }]);
  assert.equal(dry.stock, 0);
  assert.equal(inventory.getSellableStock(dry), 0);
});

test('allows sale of the exact remaining unreserved quantity for SPC-001', function () {
  var spice = makeProduct(11, 'SPC-001', 4, 3);

  assert.equal(inventory.getSellableStock(spice), 1);
  assert.deepEqual(inventory.check([spice], [{ id: 11, qty: 1 }]), { ok: true });
  inventory.reserve([spice], [{ id: 11, qty: 1 }]);
  assert.equal(spice.stock, 3);
  assert.equal(spice.reserved, 3);
  assert.equal(inventory.getSellableStock(spice), 0);
});

test('inventory boundary: permits quantities below sellable stock and rejects quantities above it', function () {
  var product = makeProduct(21, 'BOUNDARY-001', 3, 1);

  assert.equal(inventory.getSellableStock(product), 2);
  assert.deepEqual(inventory.check([product], [{ id: 21, qty: 1 }]), { ok: true });
  assert.equal(inventory.check([product], [{ id: 21, qty: 3 }]).ok, false);
});

test('inventory boundary: rejects a positive sale when all physical stock is reserved', function () {
  var product = makeProduct(22, 'BOUNDARY-002', 3, 3);

  assert.equal(inventory.getSellableStock(product), 0);
  assert.equal(inventory.check([product], [{ id: 22, qty: 1 }]).ok, false);
});

test('cancelling pending order 1007 restores physical stock and leaves unrelated holds intact', function () {
  var dry = makeProduct(6, 'DRY-001', 1, 0);
  var oil = makeProduct(4, 'OIL-001', 22, 4);
  var db = {
    products: [dry, oil],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      items: [
        { id: 6, sku: 'DRY-001', qty: 2 },
        { id: 4, sku: 'OIL-001', qty: 2 }
      ],
      total: 1407
    }],
    customers: []
  };

  var result = orders.cancel(db, 1007, 'characterization');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(dry.stock, 3);
  assert.equal(dry.reserved, 0);
  assert.equal(oil.stock, 24);
  assert.equal(oil.reserved, 4);
});

test('cancellation boundary: an already-cancelled order cannot be cancelled twice', function () {
  var product = makeProduct(6, 'DRY-001', 1, 0);
  var db = {
    products: [product],
    orders: [{
      id: 1007,
      status: 'cancelled',
      paymentMode: 'cash',
      items: [{ id: 6, sku: 'DRY-001', qty: 2 }],
      total: 900
    }],
    customers: []
  };

  var result = orders.cancel(db, 1007, 'repeat characterization');

  assert.equal(result.ok, false);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.equal(product.stock, 1);
});
