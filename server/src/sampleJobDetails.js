// The answers a client would have given for each sample job, by job title.
// They are written out, not picked at random, so that they agree with the
// title and description. Every job has a place.

const repair = (issue_type, location, access_window) => ({ location, issue_type, access_window });
const tutoring = (location, subject, level, sessions) => ({ location, subject, level, sessions_per_week: String(sessions) });
const shoot = (location, shoot_type, deliverables) => ({ location, shoot_type, deliverables });
const delivery = (load_type, pickup_location, dropoff_location) => ({ pickup_location, dropoff_location, load_type });
const design = (location, asset_type, quantity, print_deadline) => ({ location, asset_type, quantity, print_deadline });
const catering = (event_type, guests, location) => ({ guest_count: String(guests), event_type, location });
const tech = (service_type, location, timeline) => ({ service_type, location, timeline });
const cleaning = (location, property_size, frequency, supplies_provided = 'The provider') => ({ location, property_size, frequency, supplies_provided });

const DETAILS = {
  // Home Repairs
  'Repair leaking polytank and replace float valve': repair('Plumbing', 'Adenta, Accra', 'Weekdays 8am to 5pm'),
  'Replaster cracked bedroom walls and repaint': repair('Plastering and painting', 'Asokwa, Kumasi', 'Weekdays 8am to 5pm'),
  'Full service of split AC unit, cooling performance reduced': repair('AC service', 'Dzorwulu, Accra', 'Any day after 2pm'),
  'Replace water-damaged POP ceiling across two rooms': repair('Ceiling repair', 'Haatso, Accra', 'Weekdays 8am to 5pm'),
  'Fabricate and install burglar bars on six windows': repair('Metalwork', 'Dansoman, Accra', 'Flexible'),
  'Full bathroom retile with new toilet and wall-hung basin': repair('Tiling and plumbing', 'Achimota, Accra', 'Weekdays 8am to 5pm'),
  'Borehole pump repair, low pressure and frequent tripping': repair('Borehole pump', 'Kasoa, Central Region', 'Flexible'),
  'Install concealed electrical wiring across five rooms': repair('Electrical', 'Adenta, Accra', 'Weekdays 8am to 5pm'),
  'Repair compound gate and rehang wooden entrance door': repair('Metalwork and carpentry', 'Spintex Road, Accra', 'Saturday morning'),
  'Waterproof and tile an open-air rooftop terrace': repair('Waterproofing and tiling', 'Labone, Accra', 'Weekdays 8am to 5pm'),
  'Fix roof leak above master bedroom during rainy season': repair('Roofing', 'Madina, Accra', 'Flexible'),
  'Install 2,000-litre underground water storage tank': repair('Plumbing', 'Tema Community 7', 'Weekdays 8am to 5pm'),

  // Tutoring
  'WASSCE elective maths intensive, series and calculus': tutoring('Achimota, Accra', 'Elective Mathematics', 'SHS 3', 2),
  'JHS Science and Mathematics coaching, three evenings weekly': tutoring('Dansoman, Accra', 'Integrated Science and Core Mathematics', 'JHS 2', 3),
  'Python and data analysis coaching for working professional': tutoring('East Legon, Accra', 'Python and data analysis', 'Adult beginner', 2),
  'Primary school reading and comprehension support, Grade 4': tutoring('Labone, Accra', 'English reading and writing', 'Primary, Grade 4', 2),
  'University economics tutoring, Stata and regression analysis': tutoring('KNUST Area, Kumasi', 'Economics and statistics', 'University, second year', 2),
  'French conversation lessons for adult beginner': tutoring('Osu, Accra', 'French', 'Adult beginner', 2),
  'BECE full preparation, all core subjects, Kumasi': tutoring('Bantama, Kumasi', 'English, Maths and Social Studies', 'JHS 3', 4),
  'SHS 2 accounting and business management coaching': tutoring('East Legon, Accra', 'Accounting and Business Management', 'SHS 2', 2),
  'After-school STEM support for two primary school children': tutoring('Tema Community 7', 'Maths and basic science', 'Primary, Grades 3 and 5', 3),
  'Corporate presentation and public speaking coaching': tutoring('Cantonments, Accra', 'Public speaking', 'Adult professional', 1),
  'IELTS preparation intensive, target band 7.0': tutoring('Haatso, Accra', 'IELTS Academic', 'Adult', 2),
  'Senior high school physics coaching, mechanics and waves': tutoring('Madina, Accra', 'Physics', 'SHS 3', 3),

  // Photography
  'Graduation portrait session and digital album, KNUST': shoot('KNUST Area, Kumasi', 'Graduation', 'At least 80 edited photos in an online gallery'),
  'Product photography for 30 fashion accessories, white background': shoot('Osu, Accra', 'Product', 'Four or more photos of each of 30 items'),
  'Two-day corporate conference photography in Accra': shoot('Airport Residential, Accra', 'Corporate event', 'At least 300 edited photos'),
  'Traditional Akan engagement ceremony photography, full day': shoot('Asokwa, Kumasi', 'Engagement ceremony', 'At least 200 edited photos and a photo story'),
  'Restaurant interior and food photography for menu launch': shoot('Osu, Accra', 'Restaurant and food', '40 menu items and 15 interior photos'),
  'Naming ceremony and family portrait photography, East Legon': shoot('East Legon, Accra', 'Naming ceremony', 'At least 150 edited photos and 10 prints'),
  'Outdoor brand photoshoot for fashion startup, 15 looks': shoot('Accra', 'Fashion', 'At least four edited photos of each look'),
  'School annual awards ceremony photography': shoot('Kumasi', 'School event', 'At least 200 edited photos'),
  'Real estate photography for 4-bedroom property listing': shoot('North Ridge, Accra', 'Real estate', 'Interior and exterior photos of the house'),
  'Headshots and team profile photographs for corporate website': shoot('Cantonments, Accra', 'Headshots', '12 individual headshots and two group photos'),
  'Birthday party photography and same-day highlight reel': shoot('Labone, Accra', 'Birthday party', '20 photos the same day, then at least 120'),
  'Documentary photography for community project report': shoot('Koforidua, Eastern Region', 'Documentary', 'At least 60 edited photos'),

  // Cleaning
  'Deep clean of 3-bedroom apartment before new tenants': cleaning('Labone, Accra', '3 bedrooms, 140 square metres', 'Once'),
  'Weekly office cleaning for co-working space in Tesano': cleaning('Tesano, Accra', '180 square metres', 'Every Saturday', 'The client'),
  'Post-renovation deep clean, five-bedroom house in Achimota': cleaning('Achimota, Accra', '5 bedrooms, 320 square metres', 'Once'),
  'Carpet and upholstery steam cleaning, living room suite': cleaning('Dzorwulu, Accra', '60 square metres of carpet', 'Once'),
  'Monthly common area cleaning for 24-unit estate in Spintex': cleaning('Spintex Road, Accra', '24 townhouses, shared areas', 'Every month'),
  'Move-out deep clean for 4-bedroom house in Tema': cleaning('Tema Community 18', '4 bedrooms', 'Once'),
  'Pre-event venue cleaning for corporate dinner, 200 guests': cleaning('Airport Residential, Accra', 'Function room for 200 guests', 'Once'),
  'End-of-tenancy full clean for rental property in Madina': cleaning('Madina, Accra', '3 bedrooms', 'Once'),
  'Spring clean and declutter for family home in Kumasi': cleaning('Asokwa, Kumasi', '4 bedrooms', 'Once'),
  'Industrial kitchen deep clean for restaurant in Osu': cleaning('Osu, Accra', 'Restaurant kitchen', 'Every month'),
  'Post-party full clean for family home in Dansoman': cleaning('Dansoman, Accra', 'Living room, kitchen, 2 bathrooms and compound', 'Once'),
  'Specialist mould removal and bathroom sanitisation': cleaning('Labone, Accra', 'One bathroom', 'Once'),

  // Delivery
  'Full house removal from Tema to Adenta, one day': delivery('Full household furniture', 'Tema', 'Adenta'),
  'Same-day parcel delivery across Greater Accra, 20 orders': delivery('20 light parcels', 'Dansoman', 'Accra, Tema and Spintex'),
  'VIP airport transfer service over a long weekend, KIA': delivery('Airport passengers', 'KIA Airport', 'Accra'),
  'Wedding equipment delivery and return, Kasoa venue': delivery('Event equipment', 'Darkuman', 'Kasoa'),
  'Inter-city cargo delivery, Accra to Kumasi by Thursday': delivery('Trade show materials', 'Accra', 'Kumasi'),
  'Daily school morning run, five children, Madina to East Legon': delivery('Five school children', 'Madina', 'East Legon'),
  'Office relocation across Accra, full equipment move': delivery('Office equipment', 'Tesano', 'Airport Residential'),
  'Motorcycle courier for urgent document delivery, same day': delivery('Documents', 'Osu', 'Cantonments'),
  'Furniture delivery from warehouse to client homes, 5 orders': delivery('Furniture', 'Spintex', 'East Legon, Adenta, Tema and Roman Ridge'),
  'Cold chain delivery for pharmaceutical stock, weekly run': delivery('Refrigerated medicines', 'Accra', 'Six sites in Greater Accra'),
  'Removal and storage of household items for renovation': delivery('Household furniture and boxes', 'Cantonments', 'Storage facility'),
  'Bulk building materials delivery from supplier to site': delivery('Building sand and stone', 'Bortianor', 'Kasoa'),

  // Design & Print
  'Brand identity for new tailoring business, logo and cards': design('Kumasi', 'Brand identity package', '500 business cards', 'Flexible'),
  'Church anniversary flyer, banner, and programme booklet': design('Tema Community 18', 'Flyer, banner and booklet', '1000 flyers', 'Before the event next month'),
  'Restaurant menu redesign for relaunch, Osu eatery': design('Osu, Accra', 'Menu design', 'Print and digital files', 'Flexible'),
  'School open day marketing materials, A4 flyer and banner': design('East Legon, Accra', 'Flyer, banner and brochure', '500 flyers', '8 working days'),
  'Product label design for five natural skincare products': design('Tamale, Northern Region', 'Product labels', 'Five label designs', 'Flexible'),
  '30 branded social media posts for product launch campaign': design('Accra', 'Social media posts', 'Digital only', '10 working days'),
  'Corporate annual report design, 24 pages, Accra firm': design('Accra', 'Annual report', '500 copies', 'Flexible'),
  'Wedding stationery set, invitations, order of service': design('Accra', 'Wedding stationery', 'Print-ready files', '4 weeks'),
  'NGO fundraising campaign graphics, digital and print': design('North Ridge, Accra', 'Campaign graphics', '200 copies and digital files', 'Flexible'),
  'Vehicle branding design for two company cars': design('Accra', 'Vehicle branding', 'Two vehicles', 'Flexible'),
  'Canva presentation template for professional training company': design('Accra', 'Presentation template', 'Digital only', 'Flexible'),
  'Event programme and ticket design for comedy show': design('Accra', 'Event programme and tickets', 'Print-ready files', '5 working days'),

  // Catering
  'Full catering for 80-person engagement party in Cantonments': catering('Engagement party', 80, 'Cantonments, Accra'),
  'Daily office lunch for 15 staff, Dzorwulu, trial week included': catering('Daily office lunch', 15, 'Dzorwulu, Accra'),
  '40th birthday garden party catering, 50 guests in Kumasi': catering('Birthday party', 50, 'Nhyiaeso, Kumasi'),
  'Executive boardroom lunch, 12 senior guests, formal service': catering('Boardroom lunch', 12, 'Cantonments, Accra'),
  'Funeral reception catering, 200 guests in Koforidua': catering('Funeral reception', 200, 'Koforidua, Eastern Region'),
  'Naming ceremony catering, 60 guests in Roman Ridge': catering('Naming ceremony', 60, 'Roman Ridge, Accra'),
  'Corporate cocktail reception catering, 60 guests in Accra': catering('Corporate cocktail', 60, 'Airport Residential, Accra'),
  'University graduation dinner catering, 40 guests': catering('Graduation dinner', 40, 'East Legon, Accra'),
  'Outdoor wedding reception full catering, 180 guests': catering('Wedding reception', 180, 'Bantama, Kumasi'),
  'Children birthday party catering, 40 kids in East Legon': catering('Birthday party', 60, 'East Legon, Accra'),
  'Outdoor church harvest festival catering, 150 members': catering('Church harvest festival', 150, 'Takoradi, Western Region'),
  'Pop-up food stall catering for trade fair, two days': catering('Trade fair food stall', 200, 'International Conference Centre, Accra'),

  // IT & Tech Support
  'New office network setup with cabling and NAS storage': tech('Network setup', 'Tesano, Accra', '1 week'),
  'Malware removal and antivirus setup for 8 office laptops': tech('Malware removal and antivirus', 'North Ridge, Accra', '3 to 5 working days'),
  '5-page business website for Accra SME on WordPress': tech('Website development', 'Accra', 'Flexible'),
  'QuickBooks setup and staff training for retail boutique': tech('Accounting software setup', 'Osu, Accra', '1 week'),
  'CCTV installation, 4 cameras for home in Madina': tech('CCTV installation', 'Madina, Accra', '3 to 5 working days'),
  'Shopify store for Ghanaian food products brand, mobile money': tech('Online shop setup', 'Accra', 'Flexible'),
  'IT support contract for small business, monthly retainer': tech('Monthly IT support', 'Accra', 'Monthly contract'),
  'Build custom Excel dashboard for sales reporting': tech('Excel dashboard', 'Adum, Kumasi', 'Flexible'),
  'Cloud migration for small business, Google Workspace setup': tech('Cloud migration', 'Accra', 'One weekend'),
  'Software developer for simple inventory management app': tech('Custom software', 'Kumasi', '4 weeks'),
  'Repair and upgrade school computer lab, 20 desktops': tech('Computer repair', 'Tamale, Northern Region', 'Flexible'),
  'Set up social media management and scheduling tools': tech('Social media tools', 'Accra', '1 week'),
};

const DAY = 24 * 60 * 60 * 1000;

// Returns {} for a title without details. A shoot takes place after bidding closes.
export function sampleIntakeDetails(title, deadline) {
  const details = { ...DETAILS[title] };
  if (details.shoot_type) {
    details.event_date = new Date(new Date(deadline).getTime() + 10 * DAY).toISOString().slice(0, 10);
  }
  return details;
}
