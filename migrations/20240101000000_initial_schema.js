/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  // Customers table
  await knex.schema.createTable('customers', (table) => {
    table.increments('id').primary();
    table.string('name', 255).notNullable();
    table.string('email', 255).notNullable().unique();
    table.string('phone', 50);
    table.timestamps(true, true);
  });

  // Addresses table
  await knex.schema.createTable('addresses', (table) => {
    table.increments('id').primary();
    table.integer('customer_id').unsigned().notNullable()
      .references('id').inTable('customers').onDelete('CASCADE');
    table.enu('address_type', ['billing', 'shipping']).notNullable();
    table.string('street_1', 255).notNullable();
    table.string('street_2', 255);
    table.string('city', 100).notNullable();
    table.string('state', 100).notNullable();
    table.string('postal_code', 20).notNullable();
    table.string('country', 100).notNullable().defaultTo('USA');
    table.timestamps(true, true);

    table.index('customer_id');
  });

  // Units of measure table
  await knex.schema.createTable('units_of_measure', (table) => {
    table.increments('id').primary();
    table.string('code', 20).notNullable().unique();
    table.string('name', 100).notNullable();
    table.text('description');
  });

  // Packaging types table
  await knex.schema.createTable('packaging_types', (table) => {
    table.increments('id').primary();
    table.string('code', 20).notNullable().unique();
    table.string('name', 100).notNullable();
    table.text('description');
  });

  // Products table
  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary();
    table.string('sku', 50).notNullable().unique();
    table.string('name', 255).notNullable();
    table.text('description');
    table.string('cas_number', 50);
    table.integer('default_unit_id').unsigned()
      .references('id').inTable('units_of_measure').onDelete('SET NULL');
    table.integer('default_packaging_id').unsigned()
      .references('id').inTable('packaging_types').onDelete('SET NULL');
    table.decimal('unit_price', 12, 2).notNullable();
    table.timestamps(true, true);

    table.index('sku');
    table.index('cas_number');
  });

  // Sales orders table
  await knex.schema.createTable('sales_orders', (table) => {
    table.increments('id').primary();
    table.string('order_number', 50).notNullable().unique();
    table.integer('customer_id').unsigned().notNullable()
      .references('id').inTable('customers').onDelete('RESTRICT');
    table.integer('billing_address_id').unsigned()
      .references('id').inTable('addresses').onDelete('SET NULL');
    table.integer('shipping_address_id').unsigned()
      .references('id').inTable('addresses').onDelete('SET NULL');
    table.enu('status', ['draft', 'confirmed', 'shipped', 'delivered', 'cancelled'])
      .notNullable().defaultTo('draft');
    table.date('order_date').notNullable().defaultTo(knex.fn.now());
    table.date('requested_delivery_date');
    table.text('notes');
    table.decimal('subtotal', 12, 2).notNullable().defaultTo(0);
    table.decimal('tax_rate', 5, 4).notNullable().defaultTo(0);
    table.decimal('tax_amount', 12, 2).notNullable().defaultTo(0);
    table.decimal('total', 12, 2).notNullable().defaultTo(0);
    table.timestamps(true, true);

    table.index('order_number');
    table.index('customer_id');
    table.index('status');
    table.index('order_date');
  });

  // Sales order items table
  await knex.schema.createTable('sales_order_items', (table) => {
    table.increments('id').primary();
    table.integer('sales_order_id').unsigned().notNullable()
      .references('id').inTable('sales_orders').onDelete('CASCADE');
    table.integer('product_id').unsigned().notNullable()
      .references('id').inTable('products').onDelete('RESTRICT');
    table.integer('unit_of_measure_id').unsigned()
      .references('id').inTable('units_of_measure').onDelete('SET NULL');
    table.integer('packaging_type_id').unsigned()
      .references('id').inTable('packaging_types').onDelete('SET NULL');
    table.decimal('quantity', 12, 4).notNullable();
    table.decimal('unit_price', 12, 2).notNullable();
    table.decimal('discount_percent', 5, 2).notNullable().defaultTo(0);
    table.decimal('line_total', 12, 2).notNullable().defaultTo(0);
    table.text('notes');
    table.timestamps(true, true);

    table.index('sales_order_id');
    table.index('product_id');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('sales_order_items');
  await knex.schema.dropTableIfExists('sales_orders');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('packaging_types');
  await knex.schema.dropTableIfExists('units_of_measure');
  await knex.schema.dropTableIfExists('addresses');
  await knex.schema.dropTableIfExists('customers');
};
