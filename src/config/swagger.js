const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sales Order API',
      version: '1.0.0',
      description: 'REST API for managing chemical sales orders. Designed as a demo project for API parsing and ingestion testing.',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: 'http://localhost:3040',
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Customer: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            name: { type: 'string', example: 'Acme Chemical Corp' },
            email: { type: 'string', format: 'email', example: 'orders@acme.com' },
            phone: { type: 'string', example: '555-123-4567' },
            created_at: { type: 'string', format: 'date-time', readOnly: true },
            updated_at: { type: 'string', format: 'date-time', readOnly: true }
          },
          required: ['name', 'email']
        },
        Address: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            customer_id: { type: 'integer' },
            address_type: { type: 'string', enum: ['billing', 'shipping'] },
            street_1: { type: 'string', example: '123 Industrial Way' },
            street_2: { type: 'string', example: 'Suite 100' },
            city: { type: 'string', example: 'Houston' },
            state: { type: 'string', example: 'TX' },
            postal_code: { type: 'string', example: '77001' },
            country: { type: 'string', example: 'USA' },
            created_at: { type: 'string', format: 'date-time', readOnly: true },
            updated_at: { type: 'string', format: 'date-time', readOnly: true }
          },
          required: ['customer_id', 'address_type', 'street_1', 'city', 'state', 'postal_code', 'country']
        },
        UnitOfMeasure: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            code: { type: 'string', example: 'kg' },
            name: { type: 'string', example: 'Kilogram' },
            description: { type: 'string', example: 'Metric unit of mass' }
          },
          required: ['code', 'name']
        },
        PackagingType: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            code: { type: 'string', example: 'drum' },
            name: { type: 'string', example: '55-Gallon Drum' },
            description: { type: 'string', example: 'Standard industrial drum' }
          },
          required: ['code', 'name']
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            sku: { type: 'string', example: 'CHEM-001' },
            name: { type: 'string', example: 'Sodium Hydroxide' },
            description: { type: 'string', example: 'Industrial grade caustic soda' },
            cas_number: { type: 'string', example: '1310-73-2' },
            default_unit_id: { type: 'integer' },
            default_packaging_id: { type: 'integer' },
            unit_price: { type: 'number', format: 'decimal', example: 250.00 },
            created_at: { type: 'string', format: 'date-time', readOnly: true },
            updated_at: { type: 'string', format: 'date-time', readOnly: true }
          },
          required: ['sku', 'name', 'unit_price']
        },
        SalesOrder: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            order_number: { type: 'string', readOnly: true, example: 'SO-2024-0001' },
            customer_id: { type: 'integer' },
            billing_address_id: { type: 'integer' },
            shipping_address_id: { type: 'integer' },
            status: { type: 'string', enum: ['draft', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'draft' },
            order_date: { type: 'string', format: 'date' },
            requested_delivery_date: { type: 'string', format: 'date' },
            notes: { type: 'string' },
            subtotal: { type: 'number', format: 'decimal', readOnly: true },
            tax_rate: { type: 'number', format: 'decimal', example: 0.0825 },
            tax_amount: { type: 'number', format: 'decimal', readOnly: true },
            total: { type: 'number', format: 'decimal', readOnly: true },
            created_at: { type: 'string', format: 'date-time', readOnly: true },
            updated_at: { type: 'string', format: 'date-time', readOnly: true }
          },
          required: ['customer_id']
        },
        SalesOrderItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', readOnly: true },
            sales_order_id: { type: 'integer', readOnly: true },
            product_id: { type: 'integer' },
            unit_of_measure_id: { type: 'integer' },
            packaging_type_id: { type: 'integer' },
            quantity: { type: 'number', format: 'decimal', example: 10 },
            unit_price: { type: 'number', format: 'decimal', example: 250.00 },
            discount_percent: { type: 'number', format: 'decimal', example: 5.00 },
            line_total: { type: 'number', format: 'decimal', readOnly: true },
            notes: { type: 'string' },
            created_at: { type: 'string', format: 'date-time', readOnly: true },
            updated_at: { type: 'string', format: 'date-time', readOnly: true }
          },
          required: ['product_id', 'quantity', 'unit_price']
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
