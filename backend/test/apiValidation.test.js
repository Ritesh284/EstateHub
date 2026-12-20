const assert = require('node:assert/strict');
const test = require('node:test');

const inquiryRouter = require('../routes/inquiryRoutes');
const authMiddleware = require('../middleware/authMiddleware');
const { getMyProperties, getProperties, createProperty } = require('../controllers/propertyController');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const { errorHandler } = require('../middleware/errorMiddleware');

const expectValidationError = async (promise) => {
  await assert.rejects(promise, (error) => error.statusCode === 400);
};

test('inquiry creation route permits customers and rejects other roles', () => {
  const postRouteLayer = inquiryRouter.stack.find(
    (layer) => layer.route && layer.route.path === '/' && layer.route.methods.post
  );
  assert.ok(postRouteLayer, 'POST / inquiry route should exist');

  const roleGuard = postRouteLayer.route.stack[0].handle;
  let nextCalled = false;
  roleGuard({ user: { role: 'customer' } }, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let responseStatus;
  assert.throws(
    () =>
      roleGuard(
        { user: { role: 'owner' } },
        { status: (status) => (responseStatus = status) },
        () => assert.fail('Owner must not reach inquiry creation')
      ),
    /Access denied/
  );
  assert.equal(responseStatus, 403);
});

test('GET /properties/mine scopes owner results but includes all records for admins', async (t) => {
  const originalFind = Property.find;
  const originalAggregate = Property.aggregate;
  const originalCountDocuments = Inquiry.countDocuments;
  const queryFilters = [];
  const aggregateFilters = [];
  const inquiryFilters = [];

  t.after(() => {
    Property.find = originalFind;
    Property.aggregate = originalAggregate;
    Inquiry.countDocuments = originalCountDocuments;
  });

  Property.find = (filter) => {
    queryFilters.push(filter);
    return { sort: async () => [] };
  };
  Property.aggregate = async (pipeline) => {
    aggregateFilters.push(pipeline[0].$match);
    return [{ _id: 'approved', count: 1 }];
  };
  Inquiry.countDocuments = async (filter) => {
    inquiryFilters.push(filter);
    return 2;
  };

  const callEndpoint = async (role) => {
    let response;
    await getMyProperties(
      { query: {}, user: { _id: 'user-id', role } },
      { json: (body) => (response = body) }
    );
    return response;
  };

  await callEndpoint('owner');
  await callEndpoint('admin');

  assert.deepEqual(queryFilters, [{ owner: 'user-id' }, {}]);
  assert.deepEqual(aggregateFilters, [{ owner: 'user-id' }, {}]);
  assert.deepEqual(inquiryFilters, [{ owner: 'user-id' }, {}]);
});

test('property handlers reject malformed request data and repeated search filters', async () => {
  await expectValidationError(
    createProperty({ body: { title: 123 }, files: [] }, {})
  );
  await expectValidationError(
    createProperty({ body: [], files: [] }, {})
  );
  await expectValidationError(
    getProperties({ query: { search: ['house', 'villa'] } }, {})
  );
  await expectValidationError(
    getMyProperties(
      { query: { status: ['approved', 'pending'] }, user: { _id: 'user-id', role: 'owner' } },
      {}
    )
  );
});

test('error middleware returns client errors for malformed and oversized JSON', () => {
  const createResponse = () => {
    const response = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };
    return response;
  };

  const malformedJson = createResponse();
  errorHandler(
    { type: 'entity.parse.failed', status: 400, message: 'parser details' },
    {},
    malformedJson,
    () => {}
  );
  assert.equal(malformedJson.statusCode, 400);
  assert.equal(malformedJson.body.message, 'Request body contains invalid JSON.');

  const oversizedJson = createResponse();
  errorHandler(
    { type: 'entity.too.large', status: 413, message: 'parser details' },
    {},
    oversizedJson,
    () => {}
  );
  assert.equal(oversizedJson.statusCode, 413);
  assert.equal(oversizedJson.body.message, 'Request body is too large.');
});
