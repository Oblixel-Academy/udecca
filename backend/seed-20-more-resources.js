const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const resources = [
    // ========== 10 NEW BUSINESS TEMPLATES ==========
    {
      title: 'Investor Update Email Template',
      author: 'Y Combinator',
      category: 'Business',
      description: 'A monthly investor update email template from Y Combinator. Includes sections for metrics, wins, challenges, and asks.',
      price: 15,
      fileType: 'template',
      fileSize: '0.3 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-6e0c8b7c2c9d?w=600&q=70&fit=crop'
    },
    {
      title: 'Board Meeting Agenda & Minutes Pack',
      author: 'Deloitte',
      category: 'Operations',
      description: 'A complete board meeting pack with agenda templates, minute-taking formats, and resolution templates.',
      price: 25,
      fileType: 'template',
      fileSize: '1.2 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=70&fit=crop'
    },
    {
      title: 'Competitive Analysis Matrix',
      author: 'McKinsey & Company',
      category: 'Strategy',
      description: 'A structured competitive analysis matrix based on McKinsey\'s 3-horizon framework. Compare competitors across 12 dimensions.',
      price: 28,
      fileType: 'template',
      fileSize: '0.9 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=70&fit=crop'
    },
    {
      title: 'Product-Market Fit Survey Kit',
      author: 'Stanford GSB',
      category: 'Marketing',
      description: 'A PMF survey kit from Stanford GSB. Includes the Sean Ellis test, NPS questions, and qualitative interview scripts.',
      price: 22,
      fileType: 'template',
      fileSize: '0.7 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1552581234-26160f608093?w=600&q=70&fit=crop'
    },
    {
      title: 'Fundraising CRM Spreadsheet',
      author: 'Sequoia Capital',
      category: 'Finance',
      description: 'A fundraising CRM spreadsheet from Sequoia Capital. Track investor conversations, follow-ups, and commitments.',
      price: 30,
      fileType: 'template',
      fileSize: '1.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=70&fit=crop'
    },
    {
      title: 'OKR (Objectives & Key Results) Planner',
      author: 'Google Ventures',
      category: 'Strategy',
      description: 'An OKR planning template from Google Ventures. Includes quarterly OKR templates, scoring rubrics, and check-in cadence.',
      price: 18,
      fileType: 'template',
      fileSize: '0.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=70&fit=crop'
    },
    {
      title: 'Cold Email Outreach Templates',
      author: 'HubSpot Academy',
      category: 'Marketing',
      description: '12 proven cold email templates from HubSpot Academy. Covers B2B sales, partnerships, and investor outreach.',
      price: 12,
      fileType: 'template',
      fileSize: '0.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=600&q=70&fit=crop'
    },
    {
      title: 'Remote Work Policy Pack',
      author: 'GitLab',
      category: 'HR',
      description: 'A comprehensive remote work policy pack from GitLab. Covers communication norms, time zones, equipment, and performance.',
      price: 20,
      fileType: 'template',
      fileSize: '1.1 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&q=70&fit=crop'
    },
    {
      title: 'Customer Journey Map Template',
      author: 'IDEO',
      category: 'Marketing',
      description: 'A customer journey mapping template from IDEO. Includes personas, touchpoints, emotions, and opportunity areas.',
      price: 24,
      fileType: 'template',
      fileSize: '1.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=600&q=70&fit=crop'
    },
    {
      title: 'Exit Strategy Planning Template',
      author: 'Harvard Business Review',
      category: 'Business',
      description: 'An exit strategy planning template from HBR. Covers acquisition, IPO, and secondary sale scenarios with valuation modeling.',
      price: 35,
      fileType: 'template',
      fileSize: '2.1 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=70&fit=crop'
    },
    // ========== 10 NEW LEGAL FORMS ==========
    {
      title: 'Employment Contract Template',
      author: 'SHRM',
      category: 'Legal',
      description: 'A comprehensive employment contract template from SHRM. Covers compensation, benefits, termination, and non-compete clauses.',
      price: 22,
      fileType: 'legal',
      fileSize: '0.7 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600&q=70&fit=crop'
    },
    {
      title: 'Software Licensing Agreement',
      author: 'Microsoft Legal',
      category: 'Legal',
      description: 'A software licensing agreement template from Microsoft Legal. Covers licensing scope, restrictions, and liability.',
      price: 28,
      fileType: 'legal',
      fileSize: '0.9 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70&fit=crop'
    },
    {
      title: 'Trademark Assignment Form',
      author: 'USPTO',
      category: 'Legal',
      description: 'A trademark assignment form from the USPTO. Transfer ownership of a registered trademark with proper recording.',
      price: 20,
      fileType: 'legal',
      fileSize: '0.3 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&q=70&fit=crop'
    },
    {
      title: 'LLC Operating Agreement',
      author: 'LegalZoom',
      category: 'Legal',
      description: 'An LLC operating agreement template from LegalZoom. Covers ownership, management, profit distribution, and dissolution.',
      price: 30,
      fileType: 'legal',
      fileSize: '1.0 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=70&fit=crop'
    },
    {
      title: 'Loan Agreement Template',
      author: 'Wells Fargo Legal',
      category: 'Legal',
      description: 'A loan agreement template from Wells Fargo Legal. Covers principal, interest, repayment schedule, and default clauses.',
      price: 25,
      fileType: 'legal',
      fileSize: '0.8 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=70&fit=crop'
    },
    {
      title: 'Consulting Agreement Template',
      author: 'Deloitte Legal',
      category: 'Legal',
      description: 'A consulting agreement template from Deloitte Legal. Covers scope of services, fees, IP rights, and confidentiality.',
      price: 22,
      fileType: 'legal',
      fileSize: '0.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=70&fit=crop'
    },
    {
      title: 'Cease & Desist Letter Template',
      author: 'DLA Piper',
      category: 'Legal',
      description: 'A cease and desist letter template from DLA Piper. Used for IP infringement, defamation, and breach of contract.',
      price: 15,
      fileType: 'legal',
      fileSize: '0.3 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=70&fit=crop'
    },
    {
      title: 'Website Disclaimer Template',
      author: 'GDPR Compliance Board',
      category: 'Legal',
      description: 'A comprehensive website disclaimer template. Covers liability limits, affiliate disclaimers, and jurisdiction.',
      price: 12,
      fileType: 'legal',
      fileSize: '0.2 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&q=70&fit=crop'
    },
    {
      title: 'Buy-Sell Agreement (Business)',
      author: 'Baker McKenzie',
      category: 'Legal',
      description: 'A buy-sell agreement template from Baker McKenzie. Covers trigger events, valuation methods, and funding mechanisms.',
      price: 35,
      fileType: 'legal',
      fileSize: '1.3 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=70&fit=crop'
    },
    {
      title: 'Commercial Lease Agreement',
      author: 'RE/MAX Legal',
      category: 'Legal',
      description: 'A commercial lease agreement template from RE/MAX Legal. Covers rent, improvements, maintenance, and renewal options.',
      price: 28,
      fileType: 'legal',
      fileSize: '1.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=70&fit=crop'
    }
  ];

  console.log('📦 Adding ' + resources.length + ' MORE resources...\n');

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

    const doc = {
      title: r.title,
      author: r.author,
      category: r.category,
      description: r.description,
      price: r.price,
      fileType: r.fileType,
      fileSize: r.fileSize,
      coverImage: r.thumbnailUrl,
      thumbnail: r.thumbnailUrl,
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
    console.log('✅ ' + r.title + ' | $' + r.price + ' | ' + r.author);
    created++;
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ New: ' + created);
  console.log('⏭️  Skipped: ' + skipped);
  console.log('📊 Total in library: ' + await db.collection('librarybooks').countDocuments());
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
})().catch(e => console.error('❌ Error:', e.message));
