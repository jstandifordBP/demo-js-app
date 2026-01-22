/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Clear existing data in reverse order of dependencies
  await knex('sales_order_items').del();
  await knex('sales_orders').del();
  await knex('products').del();
  await knex('packaging_types').del();
  await knex('units_of_measure').del();
  await knex('addresses').del();
  await knex('customers').del();

  // Insert customers
  const customers = await knex('customers').insert([
    { name: 'Acme Chemical Corp', email: 'orders@acme-chem.com', phone: '713-555-0100' },
    { name: 'Global Manufacturing Inc', email: 'purchasing@globalmfg.com', phone: '832-555-0200' },
    { name: 'Precision Plastics LLC', email: 'supply@precisionplastics.com', phone: '281-555-0300' },
    { name: 'Texas Petrochemical Co', email: 'procurement@txpetro.com', phone: '713-555-0400' },
    { name: 'Midwest Industrial Supply', email: 'orders@midwestind.com', phone: '312-555-0500' },
    { name: 'Pacific Coast Chemicals', email: 'purchasing@paccoast.com', phone: '310-555-0600' },
    { name: 'Southeast Processing', email: 'orders@seprocessing.com', phone: '404-555-0700' },
    { name: 'Mountain States Chemical', email: 'supply@mtnstates.com', phone: '303-555-0800' }
  ]).returning('id');

  const customerIds = customers.map(c => c.id);

  // Insert addresses for customers
  await knex('addresses').insert([
    // Acme Chemical Corp
    { customer_id: customerIds[0], address_type: 'billing', street_1: '1000 Energy Corridor', street_2: 'Suite 500', city: 'Houston', state: 'TX', postal_code: '77079', country: 'USA' },
    { customer_id: customerIds[0], address_type: 'shipping', street_1: '5500 Industrial Blvd', city: 'Pasadena', state: 'TX', postal_code: '77506', country: 'USA' },
    // Global Manufacturing Inc
    { customer_id: customerIds[1], address_type: 'billing', street_1: '200 Manufacturing Way', city: 'Sugar Land', state: 'TX', postal_code: '77478', country: 'USA' },
    { customer_id: customerIds[1], address_type: 'shipping', street_1: '200 Manufacturing Way', street_2: 'Dock 12', city: 'Sugar Land', state: 'TX', postal_code: '77478', country: 'USA' },
    // Precision Plastics LLC
    { customer_id: customerIds[2], address_type: 'billing', street_1: '8800 Polymer Drive', city: 'Baytown', state: 'TX', postal_code: '77520', country: 'USA' },
    { customer_id: customerIds[2], address_type: 'shipping', street_1: '8800 Polymer Drive', street_2: 'Building C', city: 'Baytown', state: 'TX', postal_code: '77520', country: 'USA' },
    // Texas Petrochemical Co
    { customer_id: customerIds[3], address_type: 'billing', street_1: '3300 Refinery Road', city: 'Texas City', state: 'TX', postal_code: '77590', country: 'USA' },
    { customer_id: customerIds[3], address_type: 'shipping', street_1: '3300 Refinery Road', street_2: 'Tank Farm B', city: 'Texas City', state: 'TX', postal_code: '77590', country: 'USA' },
    // Midwest Industrial Supply
    { customer_id: customerIds[4], address_type: 'billing', street_1: '500 Lake Shore Drive', street_2: 'Floor 20', city: 'Chicago', state: 'IL', postal_code: '60611', country: 'USA' },
    { customer_id: customerIds[4], address_type: 'shipping', street_1: '12000 Industrial Park Ln', city: 'Gary', state: 'IN', postal_code: '46402', country: 'USA' },
    // Pacific Coast Chemicals
    { customer_id: customerIds[5], address_type: 'billing', street_1: '1 Chemical Plaza', city: 'Los Angeles', state: 'CA', postal_code: '90012', country: 'USA' },
    { customer_id: customerIds[5], address_type: 'shipping', street_1: '7500 Port Blvd', city: 'Long Beach', state: 'CA', postal_code: '90802', country: 'USA' },
    // Southeast Processing
    { customer_id: customerIds[6], address_type: 'billing', street_1: '400 Peachtree St NE', city: 'Atlanta', state: 'GA', postal_code: '30308', country: 'USA' },
    { customer_id: customerIds[6], address_type: 'shipping', street_1: '2200 Processing Way', city: 'Savannah', state: 'GA', postal_code: '31401', country: 'USA' },
    // Mountain States Chemical
    { customer_id: customerIds[7], address_type: 'billing', street_1: '1700 Lincoln St', street_2: 'Suite 3000', city: 'Denver', state: 'CO', postal_code: '80203', country: 'USA' },
    { customer_id: customerIds[7], address_type: 'shipping', street_1: '9000 Commerce City Rd', city: 'Commerce City', state: 'CO', postal_code: '80022', country: 'USA' }
  ]);

  // Insert units of measure
  const units = await knex('units_of_measure').insert([
    { code: 'kg', name: 'Kilogram', description: 'Metric unit of mass (1000 grams)' },
    { code: 'lb', name: 'Pound', description: 'Imperial unit of mass (0.453592 kg)' },
    { code: 'L', name: 'Liter', description: 'Metric unit of volume' },
    { code: 'gal', name: 'Gallon', description: 'US gallon (3.78541 liters)' },
    { code: 'mt', name: 'Metric Ton', description: '1000 kilograms' },
    { code: 'ton', name: 'Short Ton', description: '2000 pounds (907.185 kg)' },
    { code: 'bbl', name: 'Barrel', description: '42 US gallons (petroleum barrel)' },
    { code: 'oz', name: 'Ounce', description: 'Imperial unit (28.3495 grams)' },
    { code: 'mL', name: 'Milliliter', description: 'One thousandth of a liter' },
    { code: 'ft3', name: 'Cubic Foot', description: 'Volume measurement (28.3168 liters)' }
  ]).returning('id');

  const unitIds = units.map(u => u.id);

  // Insert packaging types
  const packaging = await knex('packaging_types').insert([
    { code: 'drum', name: '55-Gallon Drum', description: 'Standard steel or plastic drum, 208 liters' },
    { code: 'tote', name: 'IBC Tote', description: 'Intermediate Bulk Container, typically 275-330 gallons' },
    { code: 'bag', name: 'Bulk Bag', description: 'Flexible intermediate bulk container (FIBC), 1-2 metric tons' },
    { code: 'pail', name: '5-Gallon Pail', description: 'Small container for limited quantities' },
    { code: 'tank', name: 'Tank Truck', description: 'Bulk delivery via tanker, 4000-8000 gallons' },
    { code: 'rail', name: 'Rail Car', description: 'Bulk rail shipment, 20000-30000 gallons' },
    { code: 'iso', name: 'ISO Tank', description: 'Intermodal tank container, 5000-6000 gallons' },
    { code: 'box', name: 'Cardboard Box', description: 'Boxed containers for smaller packaged goods' },
    { code: 'bottle', name: 'Bottle/Jug', description: 'Small containers 1-5 liters' },
    { code: 'sack', name: '50-lb Sack', description: 'Paper or poly bag for dry chemicals' }
  ]).returning('id');

  const packagingIds = packaging.map(p => p.id);

  // Insert products (chemicals with CAS numbers)
  const products = await knex('products').insert([
    { sku: 'CHEM-001', name: 'Sodium Hydroxide', description: 'Caustic soda, industrial grade 50% solution', cas_number: '1310-73-2', default_unit_id: unitIds[2], default_packaging_id: packagingIds[0], unit_price: 285.00 },
    { sku: 'CHEM-002', name: 'Sulfuric Acid', description: 'Technical grade 98% concentration', cas_number: '7664-93-9', default_unit_id: unitIds[2], default_packaging_id: packagingIds[1], unit_price: 195.00 },
    { sku: 'CHEM-003', name: 'Hydrochloric Acid', description: 'Muriatic acid 31-36% solution', cas_number: '7647-01-0', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 175.00 },
    { sku: 'CHEM-004', name: 'Methanol', description: 'Technical grade methyl alcohol', cas_number: '67-56-1', default_unit_id: unitIds[3], default_packaging_id: packagingIds[1], unit_price: 425.00 },
    { sku: 'CHEM-005', name: 'Ethylene Glycol', description: 'Industrial antifreeze grade', cas_number: '107-21-1', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 385.00 },
    { sku: 'CHEM-006', name: 'Isopropyl Alcohol', description: '99% IPA technical grade', cas_number: '67-63-0', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 520.00 },
    { sku: 'CHEM-007', name: 'Acetone', description: 'Technical grade solvent', cas_number: '67-64-1', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 445.00 },
    { sku: 'CHEM-008', name: 'Toluene', description: 'Industrial solvent grade', cas_number: '108-88-3', default_unit_id: unitIds[3], default_packaging_id: packagingIds[1], unit_price: 395.00 },
    { sku: 'CHEM-009', name: 'Xylene', description: 'Mixed xylenes technical grade', cas_number: '1330-20-7', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 410.00 },
    { sku: 'CHEM-010', name: 'Phosphoric Acid', description: 'Technical grade 85%', cas_number: '7664-38-2', default_unit_id: unitIds[2], default_packaging_id: packagingIds[1], unit_price: 485.00 },
    { sku: 'CHEM-011', name: 'Sodium Hypochlorite', description: 'Bleach solution 12.5%', cas_number: '7681-52-9', default_unit_id: unitIds[3], default_packaging_id: packagingIds[0], unit_price: 125.00 },
    { sku: 'CHEM-012', name: 'Hydrogen Peroxide', description: 'Industrial 35% concentration', cas_number: '7722-84-1', default_unit_id: unitIds[2], default_packaging_id: packagingIds[0], unit_price: 295.00 },
    { sku: 'CHEM-013', name: 'Ammonia Solution', description: 'Aqueous ammonia 29%', cas_number: '7664-41-7', default_unit_id: unitIds[3], default_packaging_id: packagingIds[1], unit_price: 215.00 },
    { sku: 'CHEM-014', name: 'Sodium Carbonate', description: 'Soda ash dense grade', cas_number: '497-19-8', default_unit_id: unitIds[0], default_packaging_id: packagingIds[2], unit_price: 185.00 },
    { sku: 'CHEM-015', name: 'Calcium Chloride', description: 'Flake 77-80%', cas_number: '10043-52-4', default_unit_id: unitIds[0], default_packaging_id: packagingIds[2], unit_price: 165.00 },
    { sku: 'CHEM-016', name: 'Potassium Hydroxide', description: 'Caustic potash 90% flakes', cas_number: '1310-58-3', default_unit_id: unitIds[0], default_packaging_id: packagingIds[0], unit_price: 625.00 },
    { sku: 'CHEM-017', name: 'Citric Acid', description: 'Anhydrous food grade', cas_number: '77-92-9', default_unit_id: unitIds[0], default_packaging_id: packagingIds[2], unit_price: 545.00 },
    { sku: 'CHEM-018', name: 'Glycerin', description: 'USP grade 99.5%', cas_number: '56-81-5', default_unit_id: unitIds[0], default_packaging_id: packagingIds[0], unit_price: 685.00 },
    { sku: 'CHEM-019', name: 'Urea', description: 'Technical grade prills', cas_number: '57-13-6', default_unit_id: unitIds[4], default_packaging_id: packagingIds[2], unit_price: 325.00 },
    { sku: 'CHEM-020', name: 'Ferric Chloride', description: '40% solution for water treatment', cas_number: '7705-08-0', default_unit_id: unitIds[3], default_packaging_id: packagingIds[1], unit_price: 275.00 }
  ]).returning('id');

  const productIds = products.map(p => p.id);

  // Get address IDs for orders
  const addresses = await knex('addresses').select('id', 'customer_id', 'address_type');
  const getAddressId = (customerId, type) => {
    const addr = addresses.find(a => a.customer_id === customerId && a.address_type === type);
    return addr ? addr.id : null;
  };

  // Insert sales orders
  const orders = await knex('sales_orders').insert([
    {
      order_number: 'SO-2024-0001',
      customer_id: customerIds[0],
      billing_address_id: getAddressId(customerIds[0], 'billing'),
      shipping_address_id: getAddressId(customerIds[0], 'shipping'),
      status: 'delivered',
      order_date: '2024-01-15',
      requested_delivery_date: '2024-01-22',
      notes: 'Rush order - expedite shipping',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0002',
      customer_id: customerIds[1],
      billing_address_id: getAddressId(customerIds[1], 'billing'),
      shipping_address_id: getAddressId(customerIds[1], 'shipping'),
      status: 'shipped',
      order_date: '2024-02-01',
      requested_delivery_date: '2024-02-10',
      notes: 'Dock delivery only - call 30 min before arrival',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0003',
      customer_id: customerIds[2],
      billing_address_id: getAddressId(customerIds[2], 'billing'),
      shipping_address_id: getAddressId(customerIds[2], 'shipping'),
      status: 'confirmed',
      order_date: '2024-02-15',
      requested_delivery_date: '2024-02-28',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0004',
      customer_id: customerIds[3],
      billing_address_id: getAddressId(customerIds[3], 'billing'),
      shipping_address_id: getAddressId(customerIds[3], 'shipping'),
      status: 'draft',
      order_date: '2024-03-01',
      notes: 'Pending credit approval',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0005',
      customer_id: customerIds[4],
      billing_address_id: getAddressId(customerIds[4], 'billing'),
      shipping_address_id: getAddressId(customerIds[4], 'shipping'),
      status: 'confirmed',
      order_date: '2024-03-05',
      requested_delivery_date: '2024-03-15',
      notes: 'Monthly recurring order',
      tax_rate: 0.0625,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0006',
      customer_id: customerIds[5],
      billing_address_id: getAddressId(customerIds[5], 'billing'),
      shipping_address_id: getAddressId(customerIds[5], 'shipping'),
      status: 'shipped',
      order_date: '2024-03-10',
      requested_delivery_date: '2024-03-20',
      tax_rate: 0.0725,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0007',
      customer_id: customerIds[0],
      billing_address_id: getAddressId(customerIds[0], 'billing'),
      shipping_address_id: getAddressId(customerIds[0], 'shipping'),
      status: 'cancelled',
      order_date: '2024-03-12',
      notes: 'Cancelled per customer request - duplicate order',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0008',
      customer_id: customerIds[6],
      billing_address_id: getAddressId(customerIds[6], 'billing'),
      shipping_address_id: getAddressId(customerIds[6], 'shipping'),
      status: 'confirmed',
      order_date: '2024-03-15',
      requested_delivery_date: '2024-03-25',
      tax_rate: 0.04,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0009',
      customer_id: customerIds[7],
      billing_address_id: getAddressId(customerIds[7], 'billing'),
      shipping_address_id: getAddressId(customerIds[7], 'shipping'),
      status: 'draft',
      order_date: '2024-03-18',
      notes: 'Quote requested - pricing TBD',
      tax_rate: 0.029,
      subtotal: 0, tax_amount: 0, total: 0
    },
    {
      order_number: 'SO-2024-0010',
      customer_id: customerIds[1],
      billing_address_id: getAddressId(customerIds[1], 'billing'),
      shipping_address_id: getAddressId(customerIds[1], 'shipping'),
      status: 'delivered',
      order_date: '2024-01-20',
      requested_delivery_date: '2024-01-30',
      tax_rate: 0.0825,
      subtotal: 0, tax_amount: 0, total: 0
    }
  ]).returning('id');

  const orderIds = orders.map(o => o.id);

  // Insert order items
  const orderItems = [
    // Order 1 - Acme Chemical Corp
    { sales_order_id: orderIds[0], product_id: productIds[0], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[0], quantity: 10, unit_price: 285.00, discount_percent: 5 },
    { sales_order_id: orderIds[0], product_id: productIds[2], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 5, unit_price: 175.00, discount_percent: 0 },
    { sales_order_id: orderIds[0], product_id: productIds[10], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 20, unit_price: 125.00, discount_percent: 10 },

    // Order 2 - Global Manufacturing Inc
    { sales_order_id: orderIds[1], product_id: productIds[3], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[1], quantity: 4, unit_price: 425.00, discount_percent: 0 },
    { sales_order_id: orderIds[1], product_id: productIds[5], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 8, unit_price: 520.00, discount_percent: 5 },
    { sales_order_id: orderIds[1], product_id: productIds[6], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 6, unit_price: 445.00, discount_percent: 5 },

    // Order 3 - Precision Plastics LLC
    { sales_order_id: orderIds[2], product_id: productIds[7], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[1], quantity: 2, unit_price: 395.00, discount_percent: 0 },
    { sales_order_id: orderIds[2], product_id: productIds[8], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 4, unit_price: 410.00, discount_percent: 0 },
    { sales_order_id: orderIds[2], product_id: productIds[4], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 10, unit_price: 385.00, discount_percent: 7.5 },

    // Order 4 - Texas Petrochemical Co
    { sales_order_id: orderIds[3], product_id: productIds[1], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[4], quantity: 8000, unit_price: 0.18, discount_percent: 0 },
    { sales_order_id: orderIds[3], product_id: productIds[0], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[4], quantity: 6000, unit_price: 0.28, discount_percent: 0 },

    // Order 5 - Midwest Industrial Supply
    { sales_order_id: orderIds[4], product_id: productIds[13], unit_of_measure_id: unitIds[0], packaging_type_id: packagingIds[2], quantity: 2000, unit_price: 0.18, discount_percent: 10 },
    { sales_order_id: orderIds[4], product_id: productIds[14], unit_of_measure_id: unitIds[0], packaging_type_id: packagingIds[2], quantity: 1500, unit_price: 0.16, discount_percent: 10 },
    { sales_order_id: orderIds[4], product_id: productIds[18], unit_of_measure_id: unitIds[4], packaging_type_id: packagingIds[2], quantity: 5, unit_price: 325.00, discount_percent: 5 },

    // Order 6 - Pacific Coast Chemicals
    { sales_order_id: orderIds[5], product_id: productIds[9], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[1], quantity: 3, unit_price: 485.00, discount_percent: 0 },
    { sales_order_id: orderIds[5], product_id: productIds[11], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[0], quantity: 12, unit_price: 295.00, discount_percent: 5 },
    { sales_order_id: orderIds[5], product_id: productIds[16], unit_of_measure_id: unitIds[0], packaging_type_id: packagingIds[2], quantity: 500, unit_price: 0.54, discount_percent: 0 },

    // Order 7 - Acme (cancelled)
    { sales_order_id: orderIds[6], product_id: productIds[0], unit_of_measure_id: unitIds[2], packaging_type_id: packagingIds[0], quantity: 10, unit_price: 285.00, discount_percent: 5 },

    // Order 8 - Southeast Processing
    { sales_order_id: orderIds[7], product_id: productIds[12], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[1], quantity: 2, unit_price: 215.00, discount_percent: 0 },
    { sales_order_id: orderIds[7], product_id: productIds[19], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[1], quantity: 3, unit_price: 275.00, discount_percent: 5 },
    { sales_order_id: orderIds[7], product_id: productIds[15], unit_of_measure_id: unitIds[0], packaging_type_id: packagingIds[0], quantity: 200, unit_price: 0.62, discount_percent: 0 },

    // Order 9 - Mountain States Chemical
    { sales_order_id: orderIds[8], product_id: productIds[17], unit_of_measure_id: unitIds[0], packaging_type_id: packagingIds[0], quantity: 500, unit_price: 0.68, discount_percent: 0 },
    { sales_order_id: orderIds[8], product_id: productIds[4], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 8, unit_price: 385.00, discount_percent: 0 },

    // Order 10 - Global Manufacturing (delivered)
    { sales_order_id: orderIds[9], product_id: productIds[5], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 6, unit_price: 520.00, discount_percent: 8 },
    { sales_order_id: orderIds[9], product_id: productIds[6], unit_of_measure_id: unitIds[3], packaging_type_id: packagingIds[0], quantity: 4, unit_price: 445.00, discount_percent: 8 }
  ];

  // Calculate line totals and insert items
  for (const item of orderItems) {
    item.line_total = item.quantity * item.unit_price * (1 - item.discount_percent / 100);
    await knex('sales_order_items').insert(item);
  }

  // Update order totals
  for (const orderId of orderIds) {
    const items = await knex('sales_order_items').where('sales_order_id', orderId);
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.line_total), 0);
    const order = await knex('sales_orders').where('id', orderId).first();
    const taxAmount = subtotal * parseFloat(order.tax_rate);
    const total = subtotal + taxAmount;

    await knex('sales_orders')
      .where('id', orderId)
      .update({ subtotal, tax_amount: taxAmount, total });
  }
};
