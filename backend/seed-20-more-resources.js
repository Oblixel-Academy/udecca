const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const resources = [
    // ========== 10 NEW BUSINESS TEMPLATES ==========
    { title: 'Investor Update Email Template', author: 'Y Combinator', category: 'Business', price: 15, fileType: 'template', fileSize: '0.3 MB', description: 'A monthly investor update email template from Y Combinator. Includes sections for metrics, wins, challenges, and asks.', seed: 'investor-update-yc' },
    { title: 'Board Meeting Agenda & Minutes Pack', author: 'Deloitte', category: 'Operations', price: 25, fileType: 'template', fileSize: '1.2 MB', description: 'A complete board meeting pack with agenda templates, minute-taking formats, and resolution templates.', seed: 'board-meeting-deloitte' },
    { title: 'Competitive Analysis Matrix', author: 'McKinsey & Company', category: 'Strategy', price: 28, fileType: 'template', fileSize: '0.9 MB', description: 'A structured competitive analysis matrix based on McKinsey framework. Compare competitors across 12 dimensions.', seed: 'competitive-mckinsey' },
    { title: 'Product-Market Fit Survey Kit', author: 'Stanford GSB', category: 'Marketing', price: 22, fileType: 'template', fileSize: '0.7 MB', description: 'A PMF survey kit from Stanford GSB. Includes the Sean Ellis test, NPS questions, and qualitative interview scripts.', seed: 'pmf-stanford' },
    { title: 'Fundraising CRM Spreadsheet', author: 'Sequoia Capital', category: 'Finance', price: 30, fileType: 'template', fileSize: '1.4 MB', description: 'A fundraising CRM spreadsheet from Sequoia Capital. Track investor conversations, follow-ups, and commitments.', seed: 'fundraising-sequoia' },
    { title: 'OKR (Objectives & Key Results) Planner', author: 'Google Ventures', category: 'Strategy', price: 18, fileType: 'template', fileSize: '0.6 MB', description: 'An OKR planning template from Google Ventures. Includes quarterly OKR templates, scoring rubrics, and check-in cadence.', seed: 'okr-gv' },
    { title: 'Cold Email Outreach Templates', author: 'HubSpot Academy', category: 'Marketing', price: 12, fileType: 'template', fileSize: '0.4 MB', description: '12 proven cold email templates from HubSpot Academy. Covers B2B sales, partnerships, and investor outreach.', seed: 'cold-email-hubspot' },
    { title: 'Remote Work Policy Pack', author: 'GitLab', category: 'HR', price: 20, fileType: 'template', fileSize: '1.1 MB', description: 'A comprehensive remote work policy pack from GitLab. Covers communication norms, time zones, equipment, and performance.', seed: 'remote-work-gitlab' },
    { title: 'Customer Journey Map Template', author: 'IDEO', category: 'Marketing', price: 24, fileType: 'template', fileSize: '1.6 MB', description: 'A customer journey mapping template from IDEO. Includes personas, touchpoints, emotions, and opportunity areas.', seed: 'journey-ideo' },
    { title: 'Exit Strategy Planning Template', author: 'Harvard Business Review', category: 'Business', price: 35, fileType: 'template', fileSize: '2.1 MB', description: 'An exit strategy planning template from HBR. Covers acquisition, IPO, and secondary sale scenarios with valuation modeling.', seed: 'exit-hbr' },
    // ========== 10 NEW LEGAL FORMS ==========
    { title: 'Employment Contract Template', author: 'SHRM', category: 'Legal', price: 22, fileType: 'legal', fileSize: '0.7 MB', description: 'A comprehensive employment contract template from SHRM. Covers compensation, benefits, termination, and non-compete clauses.', seed: 'employment-shrm' },
    { title: 'Software Licensing Agreement', author: 'Microsoft Legal', category: 'Legal', price: 28, fileType: 'legal', fileSize: '0.9 MB', description: 'A software licensing agreement template from Microsoft Legal. Covers licensing scope, restrictions, and liability.', seed: 'software-license-ms' },
    { title: 'Trademark Assignment Form', author: 'USPTO', category: 'Legal', price: 20, fileType: 'legal', fileSize: '0.3 MB', description: 'A trademark assignment form from the USPTO. Transfer ownership of a registered trademark with proper recording.', seed: 'trademark-uspto' },
    { title: 'LLC Operating Agreement', author: 'LegalZoom', category: 'Legal', price: 30, fileType: 'legal', fileSize: '1.0 MB', description: 'An LLC operating agreement template from LegalZoom. Covers ownership, management, profit distribution, and dissolution.', seed: 'llc-legalzoom' },
    { title: 'Loan Agreement Template', author: 'Wells Fargo Legal', category: 'Legal', price: 25, fileType: 'legal', fileSize: '0.8 MB', description: 'A loan agreement template from Wells Fargo Legal. Covers principal, interest, repayment schedule, and default clauses.', seed: 'loan-wellsfargo' },
    { title: 'Consulting Agreement Template', author: 'Deloitte Legal', category: 'Legal', price: 22, fileType: 'legal', fileSize: '0.6 MB', description: 'A consulting agreement template from Deloitte Legal. Covers scope of services, fees, IP rights, and confidentiality.', seed: 'consulting-deloitte' },
    { title: 'Cease & Desist Letter Template', author: 'DLA Piper', category: 'Legal', price: 15, fileType: 'legal', fileSize: '0.3 MB', description: 'A cease and desist letter template from DLA Piper. Used for IP infringement, defamation, and breach of contract.', seed: 'cease-desist-dla' },
    { title: 'Website Disclaimer Template', author: 'GDPR Compliance Board', category: 'Legal', price: 12, fileType: 'legal', fileSize: '0.2 MB', description: 'A comprehensive website disclaimer template. Covers liability limits, affiliate disclaimers, and jurisdiction.', seed: 'disclaimer-gdpr' },
    { title: 'Buy-Sell Agreement (Business)', author: 'Baker McKenzie', category: 'Legal', price: 35, fileType: 'legal', fileSize: '1.3 MB', description: 'A buy-sell agreement template from Baker McKenzie. Covers trigger events, valuation methods, and funding mechanisms.', seed: 'buysell-baker' },
    { title: 'Commercial Lease Agreement', author: 'RE/MAX Legal', category: 'Legal', price: 28, fileType: 'legal', fileSize: '1.4 MB', description: 'A commercial lease agreement template from RE/MAX Legal. Covers rent, improvements, maintenance, and renewal options.', seed: 'lease-remax' }
  ];

  console.log('📦 Adding ' + resources.length + ' MORE resources with unique thumbnails...\n');

  const maxOrderDoc = await db.collection('librarybooks').findOne({}, { sort: { order: -1 } });
  let nextOrder = (maxOrderDoc && maxOrderDoc.order) ? maxOrderDoc.order + 1 : 0;

  let created = 0;
  let skipped = 0;

  for (const r of resources) {
    const existing = await db.collection('librarybooks').findOne({ title: r.title });
    if (existing) {
      console.log('⏭️  Skipping (exists): ' + r.title);
      skipped++;
      continue;
    }

    // UNIQUE thumbnail per resource using picsum seed
    const thumbUrl = 'https://picsum.photos/seed/' + r.seed + '/600/400';

    const doc = {
      title: r.title,
      author: r.author,
      category: r.category,
      description: r.description,
      price: r.price,
      fileType: r.fileType,
      fileSize: r.fileSize,
      coverImage: thumbUrl,
      thumbnail: thumbUrl,
      thumbnailFileId: null,
      resourceFileId: null,
      pdfUrl: '',
      isActive: true,
      order: nextOrder++,
      featured: false,
      hidden: false,
      pinned: false,
      downloadCount: 0,
      salesCount: 0,
      createdAt: new Date()
    };

    await db.collection('librarybooks').insertOne(doc);
    console.log('✅ ' + r.title + ' | $' + r.price + ' | ' + thumbUrl);
    created++;
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ New: ' + created);
  console.log('⏭️  Skipped: ' + skipped);
  console.log('📊 Total in library: ' + await db.collection('librarybooks').countDocuments());
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
})().catch(e => console.error('❌ Error:', e.message));
