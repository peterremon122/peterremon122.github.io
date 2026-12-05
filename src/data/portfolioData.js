import infinityBrand from '../assets/projects/infinity-brand.webp';
import infinityVenue from '../assets/projects/infinity-venue.webp';
import ipanelAcoustic from '../assets/projects/ipanel-acoustic.webp';
import ipanelFinishes from '../assets/projects/ipanel-finishes.webp';
import metrosyncMap from '../assets/projects/metrosync-map.webp';

export const SITE_URL = 'https://peterremon122.github.io/';

export const PROFILE = {
  name: 'Peter Remon',
  role: 'Frontend & Fullstack JavaScript Developer',
  location: 'Egypt',
  email: 'peterremon068@gmail.com',
  githubHandle: 'peterremon122',
  githubUrl: 'https://github.com/peterremon122',
};

export const PROJECTS = {
  ipanel: {
    id: 'ipanel',
    index: '01',
    title: 'I PANEL LLC',
    category: 'Commerce · Storefront · Order API',
    summary:
      'A customer-facing panel storefront and a separately documented commerce API, built for I PANEL LLC.',
    context:
      'I PANEL LLC sells architectural acoustic wall panels and accessories. The project pairs a React storefront with a separate Node.js and MySQL backend implementation.',
    problem:
      'Customers need a clear way to browse panel finishes, explore products and local projects, assemble an order and provide delivery or pickup details. The business also needs product, stock and order operations.',
    purpose:
      'Create a focused shopping journey while establishing backend endpoints for product catalog, order placement and administration.',
    contribution:
      'I implemented the storefront and the separate backend codebase. The supplied frontend documentation describes checkout/payment integrations as simulated or future integration points; the backend API is documented as a decoupled system. I do not present the two as a verified live integration.',
    features: [
      'React storefront pages for product browsing, product details, local projects, bag, checkout and order confirmation.',
      'Frontend checkout and contact integration boundaries that do not process real payments.',
      'Separate Express/MySQL API for product lookup, delivery or pickup orders, stock handling and authenticated administration.',
      'Transactional order creation reads current prices and stock, validates availability and commits order and inventory changes together.',
    ],
    architecture: [
      {
        label: 'Storefront',
        detail: 'React and Vite pages with shared shopping-bag state and customer checkout flows.',
      },
      {
        label: 'Commerce API',
        detail: 'Node.js and Express routes for public products and order placement, plus JWT-protected admin operations.',
      },
      {
        label: 'Persistence',
        detail: 'MySQL tables for products, variants, stock, orders and order items.',
      },
    ],
    decisions: [
      'Keep the storefront and API as separate deliverables; the supplied source does not establish a deployed connection between them.',
      'The backend accepts pay-on-delivery or pay-on-pickup orders; it does not claim online payment processing.',
      'Use a MySQL transaction and row locks so order validation and stock decrement stay consistent.',
    ],
    technologies: ['React', 'Vite', 'Node.js', 'Express', 'MySQL', 'JWT'],
    visuals: [
      {
        src: ipanelAcoustic,
        alt: 'I PANEL acoustic slat wall panel product visual in a furnished interior',
        caption: 'Product presentation artwork · not an application screenshot',
        className: 'project-visual--portrait',
      },
      {
        src: ipanelFinishes,
        alt: 'I PANEL sample board showing four acoustic panel finishes',
        caption: 'Product finish reference · supplied project material',
        className: '',
      },
    ],
    demoUrl: 'https://ipanelportland.com/',
    demoLabel: 'Visit I PANEL storefront',
    repositoryUrl: 'https://github.com/peterremon122/front-end-Ipanel-website',
    repositoryLabel: 'Storefront source',
  },
  'infinity-cts': {
    id: 'infinity-cts',
    index: '02',
    title: 'Infinity CTS',
    category: 'Corporate Site · Event Management',
    summary:
      'A corporate event-services website with inquiry handling and a Supabase-backed event administration workflow.',
    context:
      'Infinity Conferences & Travel Services presents event services and a portfolio of international events. The project includes public-facing pages alongside administrative tools.',
    problem:
      'The business needs to explain its services, present event imagery, receive prospective client inquiries and manage event records and images without editing site content by hand.',
    purpose:
      'Bring the public company experience and the underlying inquiry/event workflows into one responsive React application.',
    contribution:
      'I implemented the website and its connected inquiry and event-management workflows, including the frontend and Supabase integration.',
    features: [
      'Responsive corporate pages for company information, services, events, partners, inquiry and contact.',
      'Inquiry form records submissions in Supabase for authorized administration.',
      'Protected admin experience uses Supabase Authentication and checks admin authorization.',
      'Event records and associated images can be created, updated, uploaded, reordered, selected as covers and removed.',
      'Automatic SMTP notifications are not implemented; inquiry handling is backed by the Supabase workflow.',
    ],
    architecture: [
      {
        label: 'Web application',
        detail: 'React and Vite public routes, with reusable page and service components.',
      },
      {
        label: 'Data',
        detail: 'Supabase PostgreSQL stores inquiries, events and event-image metadata.',
      },
      {
        label: 'Media and access',
        detail: 'Supabase Storage holds event images; Supabase Auth and an admin-user check guard management pages.',
      },
    ],
    decisions: [
      'Keep event records and uploaded image metadata linked so event galleries can be ordered and assigned a cover image.',
      'Use explicit admin authorization in the app and require matching database/Storage policies for actual access control.',
      'Do not promise email automation: the project README explicitly notes that SMTP notifications are not implemented.',
    ],
    technologies: ['React', 'Vite', 'Supabase', 'PostgreSQL', 'Supabase Auth', 'Supabase Storage'],
    visuals: [
      {
        src: infinityVenue,
        alt: 'Conference venue prepared for an Infinity CTS event',
        caption: 'Event venue photography · supplied project material',
        className: 'project-visual--wide',
      },
      {
        src: infinityBrand,
        alt: 'Infinity CTS logo presented on a stationery mockup',
        caption: 'Company brand presentation · not an application screenshot',
        className: '',
      },
    ],
    demoUrl: null,
    repositoryUrl: null,
  },
  metrosync: {
    id: 'metrosync',
    index: '03',
    title: 'MetroSync',
    category: 'Real-Time Transit Information',
    summary:
      'A Cairo Metro passenger information system where station announcements are delivered live to viewers of the relevant station.',
    context:
      'Passengers need station-specific updates, while station administrators need a protected way to publish announcements.',
    problem:
      'Refreshing a page to find a new station announcement delays information and does not provide a clear link between the station publishing an update and the passengers viewing it.',
    purpose:
      'Provide station listings and push new announcements to connected viewers in the corresponding station room.',
    contribution:
      'I implemented the passenger experience, station/admin API and the Socket.IO event flow, with API tests for core station, login and authorization behavior.',
    features: [
      'Passenger view lists metro stations and subscribes to a selected station.',
      'Admin login returns a token; announcement creation is protected.',
      'New announcements are emitted to viewers in the matching station room.',
      'Socket.IO presence updates report the number of viewers joined to a station.',
      'Jest/Supertest coverage checks station listing, login and unauthorized announcement creation.',
    ],
    architecture: [
      {
        label: 'Passenger and admin UI',
        detail: 'Static HTML/CSS/JavaScript pages use shared utilities and Socket.IO events.',
      },
      {
        label: 'HTTP API',
        detail: 'Express routes use MongoDB/Mongoose, JWT authentication and request validation.',
      },
      {
        label: 'Live updates',
        detail: 'Socket.IO station rooms deliver announcements and presence updates to connected clients.',
      },
    ],
    decisions: [
      'Isolate subscribers into station-specific rooms so each update goes to the relevant station audience.',
      'Protect announcement creation with token authentication rather than trusting the passenger UI.',
      'Exercise the HTTP boundary with integration tests for expected and unauthorized requests.',
    ],
    technologies: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Socket.IO', 'JWT', 'Jest', 'Supertest'],
    visuals: [
      {
        src: metrosyncMap,
        alt: 'Cairo Metro route map with station names in Arabic and English',
        caption: 'Cairo Metro map supplied with the project · not a passenger-interface capture',
        className: 'project-visual--wide',
      },
    ],
    visualKind: 'metro-flow',
    demoUrl: null,
    repositoryUrl: null,
  },
  'ecommerce-api': {
    id: 'ecommerce-api',
    index: '04',
    title: 'E-Commerce REST API',
    category: 'Backend · REST · MongoDB',
    summary:
      'A Node.js and Express API for product CRUD and shopping-cart item operations backed by MongoDB.',
    context:
      'The project is a backend service rather than a customer-facing storefront. Its documented scope is product catalog and cart operations.',
    problem:
      'Product and cart operations need a predictable HTTP interface, persistence and consistent handling of invalid or missing MongoDB identifiers.',
    purpose:
      'Expose resource-oriented product and cart endpoints through a small Express API.',
    contribution:
      'I implemented the API routes, controllers, Mongoose models, MongoDB connection, ObjectId validation and centralized error handling.',
    features: [
      'Product endpoints list, retrieve, create, update and delete product records.',
      'Cart endpoints retrieve items with their products, add an existing product to the cart and remove a cart item.',
      'ObjectId validation middleware runs before item-by-id database operations.',
      'The cart controller checks that the referenced product exists before creating a cart item.',
    ],
    architecture: [
      {
        label: 'HTTP routes',
        detail: 'Express product and cart routers expose the API resources.',
      },
      {
        label: 'Controllers',
        detail: 'Controllers coordinate Mongoose operations and return explicit not-found responses.',
      },
      {
        label: 'Persistence and guards',
        detail: 'MongoDB/Mongoose stores Product and Cart records; ObjectId middleware validates identifier-based requests.',
      },
    ],
    decisions: [
      'Separate route declarations from controller/database operations.',
      'Reject malformed ObjectIds before issuing lookup, update or delete queries.',
      'Keep the scope explicit: this API does not include authentication or a production checkout/payment flow.',
    ],
    technologies: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'REST API'],
    visuals: [],
    visualKind: 'api-map',
    demoUrl: null,
    demoLabel: null,
    repositoryUrl: 'https://github.com/peterremon122/ecommerce-api',
    repositoryLabel: 'API repository',
    endpoints: [
      { method: 'GET', path: '/api/products', purpose: 'List products' },
      { method: 'GET', path: '/api/products/:id', purpose: 'Read product' },
      { method: 'POST', path: '/api/products', purpose: 'Create product' },
      { method: 'PUT', path: '/api/products/:id', purpose: 'Update product' },
      { method: 'DELETE', path: '/api/products/:id', purpose: 'Delete product' },
      { method: 'GET', path: '/api/cart', purpose: 'Read cart items' },
      { method: 'POST', path: '/api/cart', purpose: 'Add cart item' },
      { method: 'DELETE', path: '/api/cart/:id', purpose: 'Remove cart item' },
    ],
  },
};

export const PROJECT_ORDER = [
  PROJECTS.ipanel,
  PROJECTS['infinity-cts'],
  PROJECTS.metrosync,
  PROJECTS['ecommerce-api'],
];

export const SERVICES = [
  {
    number: '01',
    title: 'Corporate websites',
    description: 'Responsive, content-led websites with clear navigation, accessible page structure and a coherent visual identity.',
    deliverables: 'Page architecture · Responsive UI · Contact pathways',
  },
  {
    number: '02',
    title: 'E-commerce platforms',
    description: 'Product browsing, product details and shopping journeys shaped around the actual inventory and fulfilment process.',
    deliverables: 'Catalog UI · Cart and checkout flows · Order integrations',
  },
  {
    number: '03',
    title: 'React applications',
    description: 'Interactive web applications built from reusable components, considered state and responsive layouts.',
    deliverables: 'React UI · Routing · Component systems',
  },
  {
    number: '04',
    title: 'Administrative dashboards',
    description: 'Purpose-built internal interfaces for managing the records and workflows behind a public-facing service.',
    deliverables: 'Data views · Forms · Role-aware interfaces',
  },
  {
    number: '05',
    title: 'REST APIs',
    description: 'Structured Express APIs with resource-oriented routes, validation and clear error responses.',
    deliverables: 'Route design · Controllers · Validation and errors',
  },
  {
    number: '06',
    title: 'Backend and database integration',
    description: 'Connect application interfaces to relational or document databases and the services that support them.',
    deliverables: 'MySQL · MongoDB · Supabase',
  },
];

export const CREDENTIALS = {
  deci: [
    { title: 'Lite One', date: 'October 2023', image: 'deci-1.webp', aspectRatio: 1.294, verifyUrl: 'https://www.udacity.com/certificate/77CVMGNR' },
    { title: 'Level Two', date: 'October 2024', image: 'deci-2.webp', aspectRatio: 1.294, verifyUrl: 'https://www.udacity.com/certificate/GGMGM3M7' },
    { title: 'Level Three: Web Development', date: 'October 2025', image: 'deci-3.webp', aspectRatio: 1.294, verifyUrl: 'https://www.udacity.com/certificate/9KJ3M74M' },
  ],
  huawei: [
    { title: 'Overview of AI (CRA Training Program)', issuer: 'Huawei ICT Academy', image: 'huawei-ai-cra.webp', aspectRatio: 0.707 },
    { title: 'Data Management and Analysis (CRA Training Program)', issuer: 'Huawei ICT Academy', image: 'huawei-data-analysis-cra.webp', aspectRatio: 0.707 },
    { title: 'Data Management and Analytics', issuer: 'Huawei ICT Academy', image: 'huawei-data-analytics.webp', aspectRatio: 0.707 },
    { title: 'Development and Basic Concepts of Cloud Computing (Arabic)', issuer: 'Huawei ICT Academy', image: 'huawei-cloud-arabic.webp', aspectRatio: 0.707 },
    { title: 'Information Representation and Data Organization', issuer: 'Huawei ICT Academy', image: 'huawei-information.webp', aspectRatio: 0.707 },
    { title: 'Information Representation and Data Organization (CRA Training Program)', issuer: 'Huawei ICT Academy', image: 'huawei-information-cra.webp', aspectRatio: 0.707 },
    { title: 'Overview of AI', issuer: 'Huawei ICT Academy', image: 'huawei-ai.webp', aspectRatio: 0.707 },
    { title: 'Python Programming Basics', issuer: 'Huawei ICT Academy', image: 'huawei-python.webp', aspectRatio: 0.707 },
  ],
  tofas: [
    { title: 'Level 1', issuer: 'TOFAS · JavaScript', image: 'tofas-level-1.webp', aspectRatio: 1.414 },
    { title: 'Level 2', issuer: 'TOFAS · JavaScript', image: 'tofas-level-2.webp', aspectRatio: 1.414 },
    { title: 'Level 3', issuer: 'TOFAS · JavaScript', image: 'tofas-level-3.webp', aspectRatio: 1.414 },
  ],
  other: [
    { title: 'Cairo University ICDL', issuer: 'Cairo University · ICDL', image: 'icdl.webp', aspectRatio: 1.448 },
    { title: 'Technoxian Certificate', issuer: 'Technoxian', image: 'technoxian.webp', aspectRatio: 0.685 },
  ],
};

export const PAGE_META = {
  '/': {
    title: 'Peter Remon — Full-Stack Web Developer',
    description: 'Selected work by Peter Remon: commerce platforms, React applications, REST APIs and connected backend systems.',
  },
  '/services': {
    title: 'Services — Peter Remon',
    description: 'Corporate websites, e-commerce platforms, React applications, dashboards, REST APIs and backend integration.',
  },
  '/about': {
    title: 'About — Peter Remon',
    description: 'How Peter Remon approaches full-stack web development, project collaboration and maintainable software.',
  },
  '/credentials': {
    title: 'Credentials — Peter Remon',
    description: 'A source-led record of Peter Remon’s certificates and official verification links.',
  },
  '/contact': {
    title: 'Contact — Peter Remon',
    description: 'Contact Peter Remon about a web project, collaboration or full-stack development opportunity.',
  },
  '/not-found': {
    title: 'Page not found — Peter Remon',
    description: 'The requested page could not be found.',
  },
};
