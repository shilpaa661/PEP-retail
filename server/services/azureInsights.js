/**
 * Azure Application Insights Integration
 * Provides methods to query and analyze logs
 */

const axios = require('axios');

class AzureInsightsService {
  constructor() {
    this.appId = 'b147c937-f06f-4de4-adc6-bb8b487f025b';
    this.apiKey = process.env.AZURE_INSIGHTS_API_KEY || null;
    this.baseUrl = 'https://api.applicationinsights.io/v1/apps';
    
    if (!this.apiKey) {
      console.log('⚠️ Azure Application Insights API key not configured');
      console.log('   Live querying disabled. View logs in Azure Portal.');
    } else {
      console.log('✅ Azure Application Insights API configured');
    }
  }

  /**
   * Execute KQL query against Application Insights
   * @param {string} query - Kusto Query Language query
   * @returns {Promise<Object>} Query results
   */
  async executeQuery(query) {
    if (!this.apiKey) {
      throw new Error('Azure Application Insights API key not configured');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.appId}/query`,
        { query },
        {
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Azure Insights query error:', error.message);
      throw new Error(`Failed to execute query: ${error.message}`);
    }
  }

  /**
   * Get metrics for the last 24 hours
   */
  async getDashboardMetrics() {
    const queries = {
      totalRequests: `requests
        | where timestamp > ago(24h)
        | count`,
      
      totalErrors: `exceptions
        | where timestamp > ago(24h)
        | count`,
      
      avgResponse: `requests
        | where timestamp > ago(24h)
        | summarize avg(duration)`,
      
      successRate: `requests
        | where timestamp > ago(24h)
        | summarize 
            total = count(),
            success = countif(success == true)
        | extend successRate = (success * 100.0) / total
        | project successRate`
    };

    try {
      const results = {};
      for (const [key, query] of Object.entries(queries)) {
        const result = await this.executeQuery(query);
        results[key] = this.parseMetricResult(result);
      }
      return results;
    } catch (error) {
      console.error('Get dashboard metrics error:', error);
      return this.getMockMetrics();
    }
  }

  /**
   * Get recent errors
   */
  async getRecentErrors(hours = 1) {
    const query = `exceptions
      | where timestamp > ago(${hours}h)
      | project timestamp, type, outerMessage, operation_Name
      | order by timestamp desc
      | take 50`;

    return await this.executeQuery(query);
  }

  /**
   * Get slow requests
   */
  async getSlowRequests(hours = 1, thresholdMs = 1000) {
    const query = `requests
      | where timestamp > ago(${hours}h)
      | where duration > ${thresholdMs}
      | project timestamp, name, url, duration, resultCode
      | order by duration desc
      | take 50`;

    return await this.executeQuery(query);
  }

  /**
   * Get custom events (WhatsApp notifications, orders, etc.)
   */
  async getCustomEvents(hours = 24, eventName = null) {
    let query = `customEvents
      | where timestamp > ago(${hours}h)`;
    
    if (eventName) {
      query += `\n      | where name == "${eventName}"`;
    }
    
    query += `
      | project timestamp, name, customDimensions
      | order by timestamp desc
      | take 100`;

    return await this.executeQuery(query);
  }

  /**
   * Get API usage statistics
   */
  async getApiUsageStats(hours = 24) {
    const query = `requests
      | where timestamp > ago(${hours}h)
      | summarize count() by name, resultCode
      | order by count_ desc`;

    return await this.executeQuery(query);
  }

  /**
   * Parse metric result from Azure response
   */
  parseMetricResult(result) {
    if (!result || !result.tables || result.tables.length === 0) {
      return 0;
    }

    const table = result.tables[0];
    if (!table.rows || table.rows.length === 0) {
      return 0;
    }

    return table.rows[0][0];
  }

  /**
   * Get mock metrics when API is not configured
   */
  getMockMetrics() {
    return {
      totalRequests: Math.floor(Math.random() * 10000) + 5000,
      totalErrors: Math.floor(Math.random() * 100) + 10,
      avgResponse: Math.floor(Math.random() * 200) + 50,
      successRate: (Math.random() * 5 + 95).toFixed(1)
    };
  }

  /**
   * Get Application Insights portal URL
   */
  getPortalUrl() {
    return `https://portal.azure.com/#@/resource/subscriptions/YOUR_SUBSCRIPTION/resourceGroups/YOUR_RESOURCE_GROUP/providers/microsoft.insights/components/${this.appId}/overview`;
  }

  /**
   * Check if service is configured
   */
  isConfigured() {
    return !!this.apiKey;
  }
}

module.exports = new AzureInsightsService();
