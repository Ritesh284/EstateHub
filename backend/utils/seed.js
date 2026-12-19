require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');
const Favourite = require('../models/Favourite');

const sampleProperties = (ownerId) => [
  {
    title: 'Sahyadri Courtyard Bungalow',
    description:
      'A serene four-bedroom contemporary bungalow nestled amidst mature rain trees in Koregaon Park Annexe. Designed around a shaded terracotta veranda with lime-plastered walls, handcrafted teakwood louvers, Italian marble flooring, a private plunge pool, and a tranquil landscaped garden ideal for unhurried family living.',
    propertyType: 'villa',
    listingType: 'buy',
    price: 38500000,
    location: 'Pune',
    address: 'Lane 7, Koregaon Park Annexe, Pune, Maharashtra 411036',
    bedrooms: 4,
    bathrooms: 4,
    area: 4100,
    amenities: ['Private Garden', 'Pool', 'Solar Panels', 'Smart Home', 'Security System', 'Garage'],
    images: ['/images/hero-maharashtra.jpg', '/images/prop-mh-living.jpg', '/images/prop-interior.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: true,
  },
  {
    title: 'Sea-Breeze Residence at Bandra West',
    description:
      'Elevated three-bedroom apartment capturing golden-hour light and coastal breezes just minutes from Pali Hill. Features wide-format natural stone flooring, floor-to-ceiling sliding glass doors opening onto a planted sit-out deck, modular kitchen with quartz island, dedicated home study, and two covered stilt parking spaces.',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 115000,
    location: 'Mumbai',
    address: '16th Road, Pali Hill, Bandra West, Mumbai, Maharashtra 400050',
    bedrooms: 3,
    bathrooms: 3,
    area: 2050,
    amenities: ['Balcony', 'Concierge', 'Gym Access', 'EV Charging', 'Central AC', 'High-Speed Fiber'],
    images: ['/images/prop-mh-living.jpg', '/images/prop-penthouse.jpg', '/images/prop-interior.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: true,
  },
  {
    title: 'Vineyard Ridge Holiday Villa',
    description:
      'Quietly positioned overlooking rolling green hills near Gangapur Road, this weekend and full-time residence blends crisp white stucco with warm natural timber. Includes an open-plan living pavilion, sunlit dining deck, guest suite, rainwater harvesting, and ample courtyard parking.',
    propertyType: 'house',
    listingType: 'buy',
    price: 14500000,
    location: 'Nashik',
    address: 'Survey 42, Gangapur-Savargaon Road, Nashik, Maharashtra 422013',
    bedrooms: 4,
    bathrooms: 3.5,
    area: 3150,
    amenities: ['Private Garden', 'Solar Panels', 'Home Office', 'Garage', 'Pet Friendly', 'Security System'],
    images: ['/images/hero-residence.jpg', '/images/prop-bedroom.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: true,
  },
  {
    title: 'Savedi Heritage Row Townhouse',
    description:
      'Thoughtfully designed three-level townhouse on a peaceful, tree-lined lane in Savedi. Built for bright natural cross-ventilation with a private front lawn, granite staircase, modular teak kitchen, spacious terrace sit-out, and easy access to schools and daily conveniences.',
    propertyType: 'townhouse',
    listingType: 'buy',
    price: 7800000,
    location: 'Ahilyanagar',
    address: 'Gulmohar Road, Savedi, Ahilyanagar, Maharashtra 414003',
    bedrooms: 3,
    bathrooms: 3,
    area: 2150,
    amenities: ['Private Garden', 'Balcony', 'Garage', 'Solar Panels', 'In-Unit Laundry'],
    images: ['/images/prop-townhouse.jpg', '/images/prop-interior.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: false,
  },
  {
    title: 'CIDCO Garden-Facing Residence',
    description:
      'Refined two-bedroom apartment overlooking a quiet municipal garden in N-1 CIDCO. Ideal for young families and working professionals looking for calm interiors, abundant daylight, fitted wardrobes, covered parking, and effortless connectivity to Jalna Road.',
    propertyType: 'condo',
    listingType: 'rent',
    price: 24000,
    location: 'Chhatrapati Sambhajinagar',
    address: 'N-1, CIDCO, Near Prozone Mall, Chhatrapati Sambhajinagar, Maharashtra 431003',
    bedrooms: 2,
    bathrooms: 2,
    area: 1280,
    amenities: ['Balcony', 'Security System', 'High-Speed Fiber', 'In-Unit Laundry', 'Pet Friendly'],
    images: ['/images/prop-interior.jpg', '/images/prop-bedroom.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: false,
  },
  {
    title: 'Dharampeth Boutique Commercial Studio',
    description:
      'Modern low-rise glass office pavilion crafted for architecture practices, design studios, and advisory teams. Features landscaped central courtyard views, boardroom, reception lounge, backup power, high-speed fiber, and dedicated visitor parking.',
    propertyType: 'commercial',
    listingType: 'rent',
    price: 68000,
    location: 'Nagpur',
    address: 'West High Court Road, Dharampeth, Nagpur, Maharashtra 440010',
    bedrooms: 0,
    bathrooms: 2,
    area: 2950,
    amenities: ['High-Speed Fiber', 'Security System', 'Central AC', 'EV Charging', 'Concierge'],
    images: ['/images/prop-commercial.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: false,
  },
  {
    title: 'Baner Hillview 3 BHK Apartment',
    description:
      'Contemporary sunlit corner apartment near Baner Hills offering serene green views, generous balcony living, cross-ventilated bedrooms, modular kitchen, and access to a clubhouse pool and walking trail.',
    propertyType: 'apartment',
    listingType: 'rent',
    price: 42000,
    location: 'Pune',
    address: 'Panchshil Hill Road, Baner, Pune, Maharashtra 411045',
    bedrooms: 3,
    bathrooms: 3,
    area: 1680,
    amenities: ['Balcony', 'Pool', 'Gym Access', 'Security System', 'Garage', 'High-Speed Fiber'],
    images: ['/images/prop-lakeside.jpg', '/images/prop-bedroom.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: false,
  },
  {
    title: 'Civil Lines Classic Family Home',
    description:
      'Spacious independent residence on a calm tree-lined avenue in Civil Lines. Offers high ceilings, formal veranda, large dining room, private rear garden, and covered driveway parking. Currently awaiting final verification by our admin team.',
    propertyType: 'house',
    listingType: 'buy',
    price: 16500000,
    location: 'Nagpur',
    address: 'Palm Road, Civil Lines, Nagpur, Maharashtra 440001',
    bedrooms: 4,
    bathrooms: 3,
    area: 3300,
    amenities: ['Private Garden', 'Garage', 'Solar Panels', 'Home Office', 'Security System'],
    images: ['/images/prop-townhouse.jpg'],
    owner: ownerId,
    status: 'pending',
    featured: false,
  },
  {
    title: 'Worli Horizon Duplex Apartment',
    description:
      'Thoughtfully crafted duplex flat offering open city views, warm oak joinery, spacious dining terrace, and reserved podium parking in South Mumbai.',
    propertyType: 'apartment',
    listingType: 'buy',
    price: 45000000,
    location: 'Mumbai',
    address: 'Dr. Annie Besant Road, Worli, Mumbai, Maharashtra 400018',
    bedrooms: 3,
    bathrooms: 3,
    area: 2200,
    amenities: ['Concierge', 'Gym Access', 'Pool', 'Central AC', 'EV Charging'],
    images: ['/images/prop-penthouse.jpg', '/images/prop-bedroom.jpg'],
    owner: ownerId,
    status: 'approved',
    featured: false,
  },
];

const runSeed = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const adminName = process.env.ADMIN_NAME || 'EstateHub Administrator';
    const adminPhone = process.env.ADMIN_PHONE || '+91 98220 00001';

    if (!adminEmail || !adminPassword) {
      throw new Error(
        'Please set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running the seed script.'
      );
    }

    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        phone: adminPhone,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Created Admin account: ${admin.email}`);
    } else {
      console.log(`Admin account already exists: ${admin.email}`);
    }

    const shouldSeedSample = process.env.NODE_ENV !== 'production' || process.argv.includes('--with-samples');
    if (shouldSeedSample) {
      const sampleOwnerEmail = process.env.SAMPLE_OWNER_EMAIL || 'owner@estatehub.local';
      const sampleOwnerPassword = process.env.SAMPLE_OWNER_PASSWORD || 'Owner@12345';
      const sampleCustomerEmail = process.env.SAMPLE_CUSTOMER_EMAIL || 'customer@estatehub.local';
      const sampleCustomerPassword = process.env.SAMPLE_CUSTOMER_PASSWORD || 'Customer@12345';

      let owner = await User.findOne({ email: sampleOwnerEmail });
      if (!owner) {
        owner = await User.create({
          name: 'Ananya Deshmukh',
          email: sampleOwnerEmail,
          phone: '+91 98231 44520',
          password: sampleOwnerPassword,
          role: 'owner',
        });
        console.log(`Created sample Owner/Agent: ${owner.email}`);
      } else if (owner.name === 'Elena Vance') {
        owner.name = 'Ananya Deshmukh';
        owner.phone = '+91 98231 44520';
        await owner.save();
      }

      let customer = await User.findOne({ email: sampleCustomerEmail });
      if (!customer) {
        customer = await User.create({
          name: 'Rohan Kulkarni',
          email: sampleCustomerEmail,
          phone: '+91 97650 88214',
          password: sampleCustomerPassword,
          role: 'customer',
        });
        console.log(`Created sample Customer: ${customer.email}`);
      } else if (customer.name === 'Marcus Chen') {
        customer.name = 'Rohan Kulkarni';
        customer.phone = '+91 97650 88214';
        await customer.save();
      }

      const refreshIndia = process.argv.includes('--refresh-samples');
      if (refreshIndia) {
        await Promise.all([
          Favourite.deleteMany({}),
          Inquiry.deleteMany({}),
          Property.deleteMany({}),
        ]);
        console.log('Cleared old sample properties/favourites/inquiries for Maharashtra localization.');
      }

      const existingPropsCount = await Property.countDocuments();
      if (existingPropsCount === 0) {
        const createdProps = await Property.insertMany(sampleProperties(owner._id));
        console.log(`Seeded ${createdProps.length} Maharashtra sample properties (8 approved, 1 pending).`);

        await Favourite.findOneAndUpdate(
          { user: customer._id, property: createdProps[0]._id },
          { user: customer._id, property: createdProps[0]._id },
          { upsert: true, returnDocument: 'after' }
        );

        await Inquiry.create({
          property: createdProps[1]._id,
          customer: customer._id,
          owner: owner._id,
          message: 'Namaste Ananya, I would like to schedule a site visit for the Bandra West apartment this Saturday morning.',
          status: 'pending',
        });

        await Inquiry.create({
          property: createdProps[6]._id,
          customer: customer._id,
          owner: owner._id,
          message: 'Could you please confirm parking availability and the society maintenance charges for the Baner apartment?',
          status: 'responded',
          ownerNote: 'One covered parking bay is included and society maintenance is ₹4,500/month.',
        });

        console.log('Seeded 1 sample favourite and 2 sample inquiries.');
      } else {
        console.log(`Skipping sample properties (${existingPropsCount} already present).`);
      }
    }

    await mongoose.connection.close();
    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  }
};

runSeed();
