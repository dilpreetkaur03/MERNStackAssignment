const { Client } = require('@elastic/elasticsearch');

/**
 * Elasticsearch client configuration
 * Used for full-text search on course data
 */
const esClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD 
    ? {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD,
      }
    : undefined,
});

/**
 * Initialize Elasticsearch index for courses
 */
const initializeIndex = async () => {
  const indexName = 'courses';
  
  try {
    // Check if index exists
    const indexExists = await esClient.indices.exists({ index: indexName });

    if (!indexExists) {
      // Create index with mappings
      await esClient.indices.create({
        index: indexName,
        body: {
          mappings: {
            properties: {
              uniqueId: { type: 'keyword' },
              courseName: { type: 'text', analyzer: 'standard' },
              courseCode: { type: 'keyword' },
              universityCode: { type: 'keyword' },
              universityName: { type: 'text', analyzer: 'standard' },
              departmentSchool: { type: 'text' },
              disciplineMajor: { type: 'text' },
              specialization: { type: 'text' },
              courseLevel: { type: 'keyword' },
              overviewDescription: { type: 'text', analyzer: 'standard' },
              summary: { type: 'text' },
              keywords: { type: 'keyword' },
              instructor: { type: 'text' },
              firstYearTuitionFee: { type: 'integer' },
              totalTuitionFee: { type: 'integer' },
              tuitionFeeCurrency: { type: 'keyword' },
              durationMonths: { type: 'integer' },
              languageOfInstruction: { type: 'keyword' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        },
      });
      console.log(`✅ Elasticsearch index "${indexName}" created`);
    } else {
      console.log(`✅ Elasticsearch index "${indexName}" already exists`);
    }
  } catch (error) {
    console.error('❌ Error initializing Elasticsearch index:', error.message);
  }
};

/**
 * Test Elasticsearch connection
 */
const testConnection = async () => {
  try {
    const health = await esClient.cluster.health();
    console.log(`✅ Elasticsearch connected: ${health.cluster_name} (${health.status})`);
    return true;
  } catch (error) {
    console.error('❌ Elasticsearch connection failed:', error.message);
    console.log('⚠️  Continuing without Elasticsearch - search functionality will be limited');
    return false;
  }
};

module.exports = { esClient, initializeIndex, testConnection };

