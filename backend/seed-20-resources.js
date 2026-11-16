const mongoose = require('mongoose');
require('dotenv').config();

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const resources = [
    // ========== BUSINESS TEMPLATES (10) ==========
    {
      title: 'Investor Pitch Deck Template',
      author: 'Sequoia Capital',
      category: 'Business',
      description: 'A proven pitch deck structure used by Sequoia-backed startups to raise seed and Series A funding. Includes 15 slides with speaker notes.',
      price: 25,
      fileType: 'template',
      fileSize: '2.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=600&q=70&fit=crop'
    },
    {
      title: 'Business Plan Template 2026',
      author: 'Harvard Business Review',
      category: 'Business',
      description: 'A comprehensive business plan template built on HBR\'s strategy framework. Includes market analysis, competitive positioning, and financial projections.',
      price: 30,
      fileType: 'template',
      fileSize: '3.1 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=70&fit=crop'
    },
    {
      title: 'Financial Projections Model (Excel)',
      author: 'McKinsey & Company',
      category: 'Finance',
      description: '3-statement financial model with 5-year projections, DCF valuation, and scenario analysis. Used by McKinsey analysts for early-stage companies.',
      price: 35,
      fileType: 'template',
      fileSize: '1.8 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=70&fit=crop'
    },
    {
      title: 'SWOT Analysis Worksheet',
      author: 'Stanford GSB',
      category: 'Strategy',
      description: 'A structured SWOT analysis worksheet from Stanford Graduate School of Business. Includes prompt questions to uncover hidden strengths and threats.',
      price: 10,
      fileType: 'template',
      fileSize: '0.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=70&fit=crop'
    },
    {
      title: 'Marketing Funnel Blueprint',
      author: 'HubSpot Academy',
      category: 'Marketing',
      description: 'A complete marketing funnel framework covering awareness, consideration, conversion, and retention. Includes KPIs and benchmarks for each stage.',
      price: 20,
      fileType: 'template',
      fileSize: '1.2 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=70&fit=crop'
    },
    {
      title: 'Customer Onboarding Playbook',
      author: 'Salesforce',
      category: 'Operations',
      description: 'A 30-60-90 day customer onboarding playbook based on Salesforce\'s enterprise onboarding methodology. Includes checklists and email templates.',
      price: 22,
      fileType: 'template',
      fileSize: '1.5 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&q=70&fit=crop'
    },
    {
      title: 'Social Media Content Calendar',
      author: 'Hootsuite',
      category: 'Marketing',
      description: 'A 90-day social media content calendar template with post ideas, hashtags, and optimal posting times across Instagram, LinkedIn, and Twitter.',
      price: 15,
      fileType: 'template',
      fileSize: '0.9 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&q=70&fit=crop'
    },
    {
      title: 'Pricing Strategy Calculator',
      author: 'Bain & Company',
      category: 'Finance',
      description: 'An Excel calculator for pricing strategy based on value-based pricing methodology. Includes competitive analysis and willingness-to-pay modeling.',
      price: 18,
      fileType: 'template',
      fileSize: '0.7 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=70&fit=crop'
    },
    {
      title: 'Employee Handbook Template',
      author: 'SHRM',
      category: 'HR',
      description: 'A comprehensive employee handbook template from the Society for Human Resource Management. Covers policies, benefits, code of conduct, and more.',
      price: 28,
      fileType: 'template',
      fileSize: '2.2 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&q=70&fit=crop'
    },
    {
      title: 'SOP (Standard Operating Procedure) Pack',
      author: 'Toyota Production System',
      category: 'Operations',
      description: 'A standardized SOP framework based on Toyota\'s world-famous production system. Includes templates for process documentation, quality control, and continuous improvement.',
      price: 32,
      fileType: 'template',
      fileSize: '2.8 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&q=70&fit=crop'
    },
    // ========== LEGAL FORMS (10) ==========
    {
      title: 'Non-Disclosure Agreement (NDA)',
      author: 'DLA Piper',
      category: 'Legal',
      description: 'A mutual NDA template from DLA Piper, one of the world\'s largest law firms. Enforceable in multiple jurisdictions with customizable clauses.',
      price: 15,
      fileType: 'legal',
      fileSize: '0.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=70&fit=crop'
    },
    {
      title: 'Partnership Agreement',
      author: 'Baker McKenzie',
      category: 'Legal',
      description: 'A comprehensive partnership agreement template from Baker McKenzie. Covers profit sharing, decision-making, dispute resolution, and exit provisions.',
      price: 25,
      fileType: 'legal',
      fileSize: '0.8 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600&q=70&fit=crop'
    },
    {
      title: 'Independent Contractor Agreement',
      author: 'Upwork Legal',
      category: 'Legal',
      description: 'A ready-to-use independent contractor agreement from Upwork Legal. Includes scope of work, payment terms, IP assignment, and termination clauses.',
      price: 20,
      fileType: 'legal',
      fileSize: '0.5 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=70&fit=crop'
    },
    {
      title: 'Terms of Service Template',
      author: 'Google Legal',
      category: 'Legal',
      description: 'A comprehensive terms of service template based on Google\'s legal framework. Covers user obligations, liability, termination, and dispute resolution.',
      price: 18,
      fileType: 'legal',
      fileSize: '0.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&q=70&fit=crop'
    },
    {
      title: 'Privacy Policy Template',
      author: 'GDPR Compliance Board',
      category: 'Legal',
      description: 'A GDPR-compliant privacy policy template for websites and apps. Covers data collection, cookies, user rights, and cross-border data transfers.',
      price: 18,
      fileType: 'legal',
      fileSize: '0.5 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&q=70&fit=crop'
    },
    {
      title: 'Shareholder Agreement',
      author: 'Deloitte Legal',
      category: 'Legal',
      description: 'A comprehensive shareholder agreement template from Deloitte Legal. Covers share issuance, voting rights, dividends, and shareholder exit scenarios.',
      price: 30,
      fileType: 'legal',
      fileSize: '0.9 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=70&fit=crop'
    },
    {
      title: 'Last Will & Testament',
      author: 'LegalZoom',
      category: 'Legal',
      description: 'A legally binding last will and testament template from LegalZoom. Includes asset distribution, guardian designation, and executor appointment.',
      price: 22,
      fileType: 'legal',
      fileSize: '0.7 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=70&fit=crop'
    },
    {
      title: 'Power of Attorney',
      author: 'Rocket Lawyer',
      category: 'Legal',
      description: 'A general power of attorney template from Rocket Lawyer. Allows a trusted individual to make legal and financial decisions on your behalf.',
      price: 20,
      fileType: 'legal',
      fileSize: '0.4 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=70&fit=crop'
    },
    {
      title: 'Property Lease Agreement',
      author: 'RE/MAX Legal',
      category: 'Legal',
      description: 'A residential and commercial property lease agreement template from RE/MAX Legal. Covers rent, deposits, maintenance, and termination terms.',
      price: 25,
      fileType: 'legal',
      fileSize: '0.8 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=70&fit=crop'
    },
    {
      title: 'Freelance Service Contract',
      author: 'Freelancers Union',
      category: 'Legal',
      description: 'A freelance service contract template from Freelancers Union. Covers deliverables, payment schedule, revisions, and IP ownership.',
      price: 22,
      fileType: 'legal',
      fileSize: '0.6 MB',
      thumbnailUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&q=70&fit=crop'
    }
  ];

  console.log('📦 Creating ' + resources.length + ' new resources...\n');

  // Get current max order to append at the end
  const maxOrderDoc = await db.collection('librarybooks').findOne({}, { sort: { order: -1 } });
  let nextOrder = (maxOrderDoc && maxOrderDoc.order) ? maxOrderDoc.order + 1 : 0;

  let created = 0;
  let skipped = 0;

  for (const r of resources) {
    // Check if already exists (by title)
    const existing = await db.collection('librarybooks').findOne({ title: r.title });
    if (existing) {
      console.log('⏭️  Skipping (exists): ' + r.title);
      skipped++;
      continue;
    }

    // Create the book with legacy thumbnail URL (store in coverImage field)
    const doc = {
      title: r.title,
      author: r.author,
      category: r.category,
      description: r.description,
      price: r.price,
      fileType: r.fileType,
      fileSize: r.fileSize,
      coverImage: r.thumbnailUrl, // Unsplash URL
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
    console.log('✅ Created: ' + r.title + ' | $' + r.price + ' | ' + r.author);
    created++;
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Created: ' + created);
  console.log('⏭️  Skipped: ' + skipped);
  console.log('📊 Total in library: ' + await db.collection('librarybooks').countDocuments());
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
})().catch(e => console.error('❌ Error:', e.message));
