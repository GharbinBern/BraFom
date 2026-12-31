// Plans for the sample bids. Each kind of work has its own plans and steps,
// and each job has the fewest and most days that its description allows.

const WORK = {
  // Home Repairs
  tank: { plans: ['New brass float valve and crack repair, all parts included', 'Tank inspection, valve replacement and sealing, with materials', 'Valve, sealant and pipe checks included in the price'], steps: ['Inspect, replace the valve, seal the crack, pressure test', 'Drain, seal, fit the valve, refill and test'] },
  plaster: { plans: ['Plaster, primer and two coats of Dulux included', 'Two workers, dustsheets and daily cleaning included', 'Crack repair, smooth finish and matched paint, with materials'], steps: ['Chip out, bond, plaster, dry, sand and paint', 'Cover the rooms, repair the cracks, prime, paint and clean'] },
  ac: { plans: ['Full service with coil cleaning and a gas check', 'Diagnosis, deep clean and a written report', 'Certified technician, refrigerant top-up included if needed'], steps: ['Diagnose, clean the coils, check the gas, test under load', 'Inspect, service both units, run for 30 minutes, report'] },
  ceiling: { plans: ['New POP boards and two coats of ceiling paint included', 'Only the damaged sections replaced, with matching joins', 'Boards, paint and removal of the old ceiling included'], steps: ['Remove the damaged boards, check the timber, fit and paint', 'Cut out, check the frame, install, join, paint and clean'] },
  bars: { plans: ['16mm rods, primer, paint and fitting included', 'Bars and back door grill made in our workshop, then fitted', 'Site measurement, welding and installation with rawlbolts'], steps: ['Measure, weld, prime, paint and install', 'Measure on site, fabricate, finish and bolt in place'] },
  bathroom: { plans: ['Tiler and plumber on site, old fittings taken away', 'Labour, adhesive, grout and plumbing fittings included', 'Full retile, then the new toilet and basin fitted and tested'], steps: ['Strip out, prepare the walls, tile, grout, fit and test', 'Remove the old tiles, level, retile, install the toilet and basin'] },
  borehole: { plans: ['Diagnosis visit included, with the pump lifted and tested', 'Motor, pressure switch and capacitor checked on site', 'Pump repair with common spare parts included'], steps: ['Diagnose, pull the pump, repair, reinstall and set the pressure', 'Test the electrics, lift the pump, replace worn parts, test'] },
  wiring: { plans: ['Conduit, cable, sockets and switches included', 'Two electricians, with every circuit tested before handover', 'All materials and wall channels included'], steps: ['Mark out, cut channels, lay conduit, wire, connect and test', 'Plan the points, run the conduit, pull cable, fit and test'] },
  gate: { plans: ['Welder and carpenter in one visit, brass hinges included', 'Gate realigned and door rehung, with all tools and materials', 'New hinges, welding and door planing included'], steps: ['Weld the hinge, align the gate, plane and rehang the door', 'Repair the gate, reshape the door, fit the hinges, test'] },
  terrace: { plans: ['Liquid membrane, outdoor tiles and edge trim included', 'Waterproofing cured fully before any tiling', 'All materials included, with a water test before tiling'], steps: ['Repair the screed, waterproof, cure, tile, grout and trim', 'Prepare the deck, apply the membrane, test, tile and finish'] },
  roof: { plans: ['New flashings, sealant and a water test included', 'Two roofers with safety harnesses, materials included', 'Lifted sheets reseated and all ridge joints sealed'], steps: ['Find the leaks, replace the flashing, seal and water test', 'Inspect, reseat the sheets, seal the joints and test'] },
  storage: { plans: ['Excavation, sand bed, pipes and valves included', 'Tank placed, connected and tested, with all fittings', 'Digging, HDPE pipes and backfilling included'], steps: ['Dig, level the base, place the tank, connect, backfill and test', 'Excavate, lay the sand, install, plumb in and test'] },

  // Tutoring
  school: { plans: ['Past questions in every session and marked homework', 'Lessons built around the weak topics, with regular tests', 'Worked examples, practice sheets and progress notes'], steps: ['Assess, plan, teach, practise and test', 'First assessment, weekly topics, mock test, review'] },
  children: { plans: ['Short activities, games and praise for good effort', 'Patient lessons with materials for the right age', 'Hands-on lessons and regular feedback for parents'], steps: ['Meet the family, assess, teach and report back', 'Find the level, set small goals, practise and review'] },
  python: { plans: ['Marketing data examples in pandas and matplotlib', 'Practical exercises, session notes and small projects', 'Python from the beginning, with a project each fortnight'], steps: ['Python basics, pandas, charts, final project', 'Set up, learn the basics, analyse data, build a report'] },
  economics: { plans: ['Past examination papers and Stata output explained', 'Regression and hypothesis testing, step by step', 'Focused revision before the mid-semester examinations'], steps: ['Find the gaps, revise the theory, practise in Stata, past papers', 'Hypothesis tests, regression, Stata, timed practice'] },
  french: { plans: ['Conversation from the first lesson, with workplace words', 'Speaking practice for daily life and work in Abidjan', 'Practical French, with a speaking review each month'], steps: ['Greetings, daily needs, workplace French, free conversation', 'Assess, learn the basics, practise speaking, monthly review'] },
  speaking: { plans: ['Six recorded sessions with feedback after each', 'Slide design, delivery and a personal development plan', 'Board presentation practice with video review'], steps: ['Assess, plan, practise, record, review', 'First presentation, feedback, slide work, final practice'] },
  ielts: { plans: ['All four skills, with two timed mock tests', 'Extra time on Task 1, Task 2 and the speaking interview', 'Marked essays and speaking practice every week'], steps: ['Level test, skills practice, mock test, review, second mock', 'Assess, build writing and speaking, two full mock tests'] },

  // Photography
  event: { plans: ['Full event coverage with an online gallery', 'Two cameras, backup equipment and edited photos', 'Natural photos of the event, plus the group portraits'], steps: ['Agree the shot list, cover the event, select, edit, deliver', 'Plan, photograph, edit and share the gallery'] },
  portrait: { plans: ['Lighting, retouching and an online gallery included', 'Relaxed portraits with colour-corrected final images', 'Portable studio lights and a preview after the shoot'], steps: ['Plan the shots, set up, photograph, retouch, deliver', 'Agree the style, shoot, choose, edit and share'] },
  product: { plans: ['Portable studio, diffusers and colour correction included', 'White background photos, plus a lifestyle shot of each item', 'Consistent lighting and high-resolution files'], steps: ['Test shots, photograph the items, edit, deliver', 'Prepare the items, shoot each angle, correct the colour, deliver'] },
  food: { plans: ['Soft lighting and simple food styling included', 'Menu items and interior shots in one closed-day session', 'Edited files for web and print'], steps: ['Agree the menu list, style, shoot, edit, deliver', 'Interior first, then the dishes, edit and deliver'] },
  fashion: { plans: ['Mood board before the shoot and edited lookbook images', 'Natural light and reflector, at both locations', 'All 15 looks photographed, with web and print files'], steps: ['Mood board, location check, shoot, select and edit', 'Approve the style, photograph the looks, edit, deliver'] },
  property: { plans: ['Wide-angle photos of every room and the compound', 'Bright, corrected images ready for the listing', 'Interior and exterior photos, drone shots at extra cost'], steps: ['Walk through, photograph, correct, deliver', 'Exterior, interior, edit and send'] },

  // Cleaning
  home: { plans: ['Cleaning team with all equipment and materials', 'Kitchen, bathrooms, windows and floors, room by room', 'Room checklist and a walkthrough at the end'], steps: ['Inspect, clean the kitchen and bathrooms, floors, walkthrough', 'Remove rubbish, deep clean each room, wash floors, check'] },
  routine: { plans: ['The same trained team on every visit', 'Fixed schedule with a signed checklist each time', 'A supervisor checks the work after every visit'], steps: ['Agree the checklist, clean, inspect, sign off', 'Site visit, first clean, feedback, regular schedule'] },
  building: { plans: ['Crew of four, with dust and debris removed', 'Paint spots, cement and dust cleared from every surface', 'Machines, materials and debris disposal included'], steps: ['Clear the debris, remove dust, scrub tiles, wash windows', 'Compound, rooms, floors, frames and final check'] },
  carpet: { plans: ['Hot water extraction machine and stain treatment', 'Carpets, sofa and chairs cleaned and deodorised', 'Commercial machine, with extra work on the wine stain'], steps: ['Vacuum, treat the stain, extract, deodorise', 'Test the fabric, clean the carpets, clean the furniture, dry'] },
  mould: { plans: ['Child-safe treatment, new grout and mould-resistant paint', 'Ventilation duct cleared, so that the mould does not return', 'Fungicide, scrubbing and regrouting included'], steps: ['Clear the duct, treat the mould, regrout, paint', 'Inspect, apply fungicide, scrub, regrout and paint'] },
  kitchen: { plans: ['Food-safe products and full degreasing', 'Extraction hood, filters and equipment cleaned', 'Sunday morning team with commercial equipment'], steps: ['Degrease the hood, clean equipment, sanitise, wash floors', 'Move the units, degrease, descale, sanitise and check'] },

  // Delivery
  moving: { plans: ['Covered truck, wrapping and trained handlers included', 'Furniture taken apart, wrapped, moved and set up again', 'Packing materials, fuel and loading included'], steps: ['Wrap, load, transport, unload and set up', 'Check the list, pack, move, unpack and confirm'] },
  courier: { plans: ['Live updates on WhatsApp and a signature at each stop', 'Licensed rider, fuel included, photos on delivery', 'Planned route with proof of delivery'], steps: ['Collect, confirm, deliver, get signatures', 'Pick up, follow the route, deliver, report'] },
  driver: { plans: ['Clean, insured vehicle and an experienced driver', 'Punctual licensed driver, fuel included', 'Air-conditioned vehicle, with a call before each pickup'], steps: ['Confirm the times, arrive early, drive, confirm arrival', 'Check the route, collect the passengers, drop them off safely'] },
  cargo: { plans: ['Covered vehicle, handlers and fuel included', 'Signed waybill, delivery photo and WhatsApp updates', 'Goods secured, checked at collection and on arrival'], steps: ['Inspect, load, secure, transport, unload', 'Collect, sign the waybill, deliver, send photos'] },
  cold: { plans: ['Refrigerated van with a temperature log', 'Kept between 2 and 8 degrees, with signed records', 'Insulated transport and a temperature check at each stop'], steps: ['Cool the van, load, deliver, record temperatures', 'Check the stock, follow the route, sign, report'] },
  tipper: { plans: ['Tipper truck, driver and fuel included', 'Four loads with a signed note for each', '10-tonne tipper that can use unpaved roads'], steps: ['Load, transport, tip, sign the note', 'Two loads on each day, tipped where you choose'] },

  // Design & Print
  brand: { plans: ['Three logo concepts and two rounds of changes', 'Logo, stationery and print-ready files', 'Modern design with a link to Ghanaian textiles'], steps: ['Brief, three concepts, revisions, final files', 'Research, sketches, chosen logo, stationery, delivery'] },
  print: { plans: ['Print-ready files checked before they go to the printer', 'Matched designs for every item on the list', 'Clear layouts, with changes after the first draft'], steps: ['Brief, first draft, changes, print-ready files', 'Collect the content, design, review, final files'] },
  digital: { plans: ['One matched style across the full set', 'Editable source files included', 'Clean typography in your brand colours'], steps: ['Agree the style, design, review, export', 'Sample designs, approval, full set, delivery'] },
  vehicle: { plans: ['Full-size vector files for both vehicles', 'Side and three-quarter mockups before final files', 'Bold design that is easy to read at a distance'], steps: ['Measure, mockup, approval, vector files', 'Collect the logo, design both vehicles, revise, deliver'] },

  // Catering
  party: { plans: ['Food, serving staff, setup and cleaning included', 'Freshly cooked food and a drinks station', 'Menu agreed in advance, with staff for the full event'], steps: ['Agree the menu, shop, cook, serve, clean', 'Confirm numbers, prepare, set up, serve, clear'] },
  formal: { plans: ['Uniformed staff, tableware and linen included', 'Proposed menu and careful presentation', 'Full service from setup to cleaning'], steps: ['Approve the menu, prepare, set up, serve, clear', 'Check dietary needs, cook, plate, serve, clean'] },
  lunch: { plans: ['Labelled portions delivered by 12:30pm each day', 'Weekly Ghanaian menu from a certified kitchen', 'Main dish, side and water in every portion'], steps: ['Agree the menu, one-week trial, feedback, daily delivery', 'Check dietary needs, cook each morning, pack, deliver'] },
  stall: { plans: ['Cooks, equipment, packaging and staff for both days', 'Jollof, waakye and tilapia cooked fresh at the stall', 'Full stall service from 9am to 6pm'], steps: ['Plan the stock, set up, cook and sell, clear', 'Prepare, open the stall, restock overnight, close'] },

  // IT & Tech Support
  network: { plans: ['Cabling, router, switch, NAS and firewall set up', 'Staff and guest Wi-Fi tested on both floors', 'Network diagram and administrator training included'], steps: ['Survey, lay cables, configure, test, train', 'Plan the points, install, secure the network, hand over'] },
  computers: { plans: ['Every machine checked, repaired and tested', 'Updates, antivirus and printer connection included', 'A short report on the condition of each machine'], steps: ['Assess, repair, update, test, report', 'Back up files, clean, install software, check each machine'] },
  website: { plans: ['Mobile-friendly site, with training at handover', 'Built, tested and handed over with all logins', 'Clean theme in your brand colours, easy to update'], steps: ['Plan the pages, design, build, test, train', 'Collect the content, set up, review, launch'] },
  setup: { plans: ['Installation, setup and a two-hour training session', 'Accounts configured, tested and explained to your team', 'Setup with a short written guide for your staff'], steps: ['Review your needs, configure, test, train', 'Plan, set up, check with your team, hand over'] },
  cctv: { plans: ['Four cameras, DVR, 2TB drive and conduit included', 'Night-vision cameras with viewing on your phone', 'Neat cabling, motion alerts and a demonstration'], steps: ['Survey, mount the cameras, run cables, set up, test', 'Agree the positions, install, configure the DVR, demonstrate'] },
  support: { plans: ['Priority issues answered within four hours', 'Remote help, site visits and a monthly report', 'Monthly check-in and security reviews included'], steps: ['Audit, fix urgent issues, monthly support, report', 'Record the equipment, set up support, review each month'] },
  software: { plans: ['Built around your own data, with a simple guide', 'Tested with your staff before handover', 'Clear screens that are easy for new staff'], steps: ['Agree the features, build, test, hand over', 'First version, feedback, final version, guide'] },
};

// [kind of work, fewest days, most days]
const JOBS = {
  'Repair leaking polytank and replace float valve': ['tank', 1, 2],
  'Replaster cracked bedroom walls and repaint': ['plaster', 5, 8],
  'Full service of split AC unit, cooling performance reduced': ['ac', 1, 2],
  'Replace water-damaged POP ceiling across two rooms': ['ceiling', 2, 4],
  'Fabricate and install burglar bars on six windows': ['bars', 5, 9],
  'Full bathroom retile with new toilet and wall-hung basin': ['bathroom', 6, 10],
  'Borehole pump repair, low pressure and frequent tripping': ['borehole', 1, 3],
  'Install concealed electrical wiring across five rooms': ['wiring', 5, 9],
  'Repair compound gate and rehang wooden entrance door': ['gate', 1, 2],
  'Waterproof and tile an open-air rooftop terrace': ['terrace', 8, 12],
  'Fix roof leak above master bedroom during rainy season': ['roof', 1, 3],
  'Install 2,000-litre underground water storage tank': ['storage', 3, 5],

  // The length of the course
  'WASSCE elective maths intensive, series and calculus': ['school', 56, 56],
  'JHS Science and Mathematics coaching, three evenings weekly': ['school', 56, 84],
  'Python and data analysis coaching for working professional': ['python', 56, 56],
  'Primary school reading and comprehension support, Grade 4': ['children', 56, 84],
  'University economics tutoring, Stata and regression analysis': ['economics', 14, 20],
  'French conversation lessons for adult beginner': ['french', 84, 112],
  'BECE full preparation, all core subjects, Kumasi': ['school', 84, 112],
  'SHS 2 accounting and business management coaching': ['school', 56, 84],
  'After-school STEM support for two primary school children': ['children', 56, 84],
  'Corporate presentation and public speaking coaching': ['speaking', 42, 49],
  'IELTS preparation intensive, target band 7.0': ['ielts', 42, 54],
  'Senior high school physics coaching, mechanics and waves': ['school', 42, 56],

  // From the shoot to the finished photos
  'Graduation portrait session and digital album, KNUST': ['portrait', 3, 5],
  'Product photography for 30 fashion accessories, white background': ['product', 4, 7],
  'Two-day corporate conference photography in Accra': ['event', 4, 5],
  'Traditional Akan engagement ceremony photography, full day': ['event', 5, 10],
  'Restaurant interior and food photography for menu launch': ['food', 2, 4],
  'Naming ceremony and family portrait photography, East Legon': ['event', 4, 7],
  'Outdoor brand photoshoot for fashion startup, 15 looks': ['fashion', 3, 5],
  'School annual awards ceremony photography': ['event', 3, 5],
  'Real estate photography for 4-bedroom property listing': ['property', 1, 2],
  'Headshots and team profile photographs for corporate website': ['portrait', 2, 3],
  'Birthday party photography and same-day highlight reel': ['event', 2, 4],
  'Documentary photography for community project report': ['event', 2, 3],

  'Deep clean of 3-bedroom apartment before new tenants': ['home', 1, 2],
  'Weekly office cleaning for co-working space in Tesano': ['routine', 1, 1],
  'Post-renovation deep clean, five-bedroom house in Achimota': ['building', 2, 4],
  'Carpet and upholstery steam cleaning, living room suite': ['carpet', 1, 2],
  'Monthly common area cleaning for 24-unit estate in Spintex': ['routine', 2, 2],
  'Move-out deep clean for 4-bedroom house in Tema': ['home', 1, 2],
  'Pre-event venue cleaning for corporate dinner, 200 guests': ['home', 1, 1],
  'End-of-tenancy full clean for rental property in Madina': ['home', 1, 3],
  'Spring clean and declutter for family home in Kumasi': ['home', 1, 1],
  'Industrial kitchen deep clean for restaurant in Osu': ['kitchen', 1, 1],
  'Post-party full clean for family home in Dansoman': ['home', 1, 1],
  'Specialist mould removal and bathroom sanitisation': ['mould', 2, 4],

  'Full house removal from Tema to Adenta, one day': ['moving', 1, 1],
  'Same-day parcel delivery across Greater Accra, 20 orders': ['courier', 1, 1],
  'VIP airport transfer service over a long weekend, KIA': ['driver', 3, 3],
  'Wedding equipment delivery and return, Kasoa venue': ['cargo', 1, 1],
  'Inter-city cargo delivery, Accra to Kumasi by Thursday': ['cargo', 1, 1],
  'Daily school morning run, five children, Madina to East Legon': ['driver', 5, 5],
  'Office relocation across Accra, full equipment move': ['moving', 1, 1],
  'Motorcycle courier for urgent document delivery, same day': ['courier', 1, 1],
  'Furniture delivery from warehouse to client homes, 5 orders': ['cargo', 1, 2],
  'Cold chain delivery for pharmaceutical stock, weekly run': ['cold', 1, 1],
  'Removal and storage of household items for renovation': ['moving', 56, 58],
  'Bulk building materials delivery from supplier to site': ['tipper', 2, 2],

  'Brand identity for new tailoring business, logo and cards': ['brand', 7, 12],
  'Church anniversary flyer, banner, and programme booklet': ['print', 5, 10],
  'Restaurant menu redesign for relaunch, Osu eatery': ['print', 7, 12],
  'School open day marketing materials, A4 flyer and banner': ['print', 5, 8],
  'Product label design for five natural skincare products': ['print', 7, 12],
  '30 branded social media posts for product launch campaign': ['digital', 6, 10],
  'Corporate annual report design, 24 pages, Accra firm': ['print', 10, 15],
  'Wedding stationery set, invitations, order of service': ['print', 14, 24],
  'NGO fundraising campaign graphics, digital and print': ['print', 7, 12],
  'Vehicle branding design for two company cars': ['vehicle', 5, 10],
  'Canva presentation template for professional training company': ['digital', 7, 12],
  'Event programme and ticket design for comedy show': ['print', 3, 5],

  'Full catering for 80-person engagement party in Cantonments': ['party', 1, 1],
  'Daily office lunch for 15 staff, Dzorwulu, trial week included': ['lunch', 5, 5],
  '40th birthday garden party catering, 50 guests in Kumasi': ['party', 1, 1],
  'Executive boardroom lunch, 12 senior guests, formal service': ['formal', 1, 1],
  'Funeral reception catering, 200 guests in Koforidua': ['party', 1, 1],
  'Naming ceremony catering, 60 guests in Roman Ridge': ['party', 1, 1],
  'Corporate cocktail reception catering, 60 guests in Accra': ['formal', 1, 1],
  'University graduation dinner catering, 40 guests': ['formal', 1, 1],
  'Outdoor wedding reception full catering, 180 guests': ['party', 1, 1],
  'Children birthday party catering, 40 kids in East Legon': ['party', 1, 1],
  'Outdoor church harvest festival catering, 150 members': ['party', 1, 1],
  'Pop-up food stall catering for trade fair, two days': ['stall', 2, 2],

  'New office network setup with cabling and NAS storage': ['network', 4, 7],
  'Malware removal and antivirus setup for 8 office laptops': ['computers', 3, 5],
  '5-page business website for Accra SME on WordPress': ['website', 7, 14],
  'QuickBooks setup and staff training for retail boutique': ['setup', 3, 6],
  'CCTV installation, 4 cameras for home in Madina': ['cctv', 3, 5],
  'Shopify store for Ghanaian food products brand, mobile money': ['website', 7, 14],
  'IT support contract for small business, monthly retainer': ['support', 30, 30],
  'Build custom Excel dashboard for sales reporting': ['software', 4, 8],
  'Cloud migration for small business, Google Workspace setup': ['setup', 2, 2],
  'Software developer for simple inventory management app': ['software', 18, 28],
  'Repair and upgrade school computer lab, 20 desktops': ['computers', 5, 10],
  'Set up social media management and scheduling tools': ['setup', 3, 6],
};

const UPDATES = [
  'A WhatsApp message at the start, at each step and at the end',
  'A phone call before the work begins and a message each day',
  'One contact person who answers questions throughout the job',
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Returns undefined for a title that is not a sample job.
export function sampleBidProposal(title) {
  if (!Object.hasOwn(JOBS, title)) return undefined;
  const [work, fewest, most] = JOBS[title];
  return {
    timeline_days: fewest + Math.floor(Math.random() * (most - fewest + 1)),
    supervision_plan: pick(UPDATES),
    milestone_plan: pick(WORK[work].steps),
    category_detail: pick(WORK[work].plans),
  };
}
