// The one list of categories, used by Home, Open jobs and Post a job.
// `value` and the field names must match server/src/routes/jobs.js.
export const CATEGORIES = [
  {
    value: 'Home Repairs',
    label: 'Home repairs',
    sign: 'red',
    planHint: 'Parts, tools and how you will do the repair',
    fields: [
      { name: 'issue_type', label: 'Kind of repair', placeholder: 'Plumbing' },
      { name: 'access_window', label: 'When can the provider come?', placeholder: 'Weekdays, 8 am to 5 pm', part: 'where' },
    ],
  },
  {
    value: 'Tutoring',
    label: 'Tutoring',
    sign: 'yellow',
    planHint: 'How you teach and follow progress',
    fields: [
      { name: 'subject', label: 'Subject', placeholder: 'Core Mathematics' },
      { name: 'level', label: 'Level', placeholder: 'JHS 3' },
      { name: 'sessions_per_week', label: 'Sessions each week', type: 'number', placeholder: '3' },
    ],
  },
  {
    value: 'Delivery',
    label: 'Delivery',
    sign: 'white-teal',
    planHint: 'Vehicle, handling and route',
    fields: [
      { name: 'load_type', label: 'What needs moving?', placeholder: 'Household furniture' },
      { name: 'pickup_location', label: 'Pick up from', placeholder: 'Madina', part: 'where' },
      { name: 'dropoff_location', label: 'Deliver to', placeholder: 'East Legon', part: 'where' },
    ],
  },
  {
    value: 'Catering',
    label: 'Catering',
    sign: 'ink',
    planHint: 'Menu, serving staff and food safety',
    fields: [
      { name: 'event_type', label: 'Event', placeholder: 'Naming ceremony' },
      { name: 'guest_count', label: 'Number of guests', type: 'number', placeholder: '60' },
    ],
  },
  {
    value: 'IT & Tech Support',
    label: 'IT and tech',
    sign: 'white-red',
    planHint: 'Technical approach and handover',
    fields: [
      { name: 'service_type', label: 'Kind of help', placeholder: 'Network setup' },
      { name: 'timeline', label: 'How soon?', placeholder: 'Within one week', part: 'where' },
    ],
  },
  {
    value: 'Photography',
    label: 'Photography',
    sign: 'ink-yellow',
    planHint: 'Equipment, shoot and editing',
    fields: [
      { name: 'shoot_type', label: 'Kind of shoot', placeholder: 'Graduation' },
      { name: 'deliverables', label: 'What do you want to receive?', placeholder: '80 edited photos' },
      { name: 'event_date', label: 'Date of the shoot', type: 'date', part: 'where' },
    ],
  },
  {
    value: 'Design & Print',
    label: 'Design and print',
    sign: 'yellow-red',
    planHint: 'Design steps, revisions and print preparation',
    fields: [
      { name: 'asset_type', label: 'What needs designing?', placeholder: 'Flyer and banner' },
      { name: 'quantity', label: 'How many copies?', placeholder: '500 copies' },
      { name: 'print_deadline', label: 'Needed by', type: 'date', part: 'where' },
    ],
  },
  {
    value: 'Cleaning',
    label: 'Cleaning',
    sign: 'red',
    planHint: 'What you will clean and how',
    fields: [
      { name: 'property_size', label: 'Size of the place', placeholder: '3 bedrooms' },
      { name: 'frequency', label: 'How often?', placeholder: 'Once' },
      { name: 'supplies_provided', label: 'Who brings the supplies?', placeholder: 'The provider' },
    ],
  },
]

const byValue = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]))

export const findCategory = (value) => byValue[value]
export const categoryLabel = (value) => byValue[value]?.label || value || ''
