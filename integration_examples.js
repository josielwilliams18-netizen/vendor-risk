/**
 * Vendor Risk Scoring Agent - Integration Examples
 * 
 * Practical examples showing how to integrate the agent into existing systems
 */

// ============================================================================
// EXAMPLE 1: EXPRESS.JS API ENDPOINT
// ============================================================================

/**
 * Express.js API endpoint for vendor risk assessment
 */
function expressIntegrationExample() {
  const express = require('express');
  const { VendorRiskAgent } = require('./vendor_risk_agent.js');
  
  const app = express();
  app.use(express.json());
  
  // Initialize agent (consider caching in production)
  let agent = new VendorRiskAgent();

  /**
   * POST /api/vendor/evaluate
   * Evaluate a specific vendor's risk
   */
  app.post('/api/vendor/evaluate', (req, res) => {
    const { vendorId } = req.body;
    
    const vendorRisk = agent.riskMatrix.vendors.find(v => v.vendorId === vendorId);
    const vendorData = agent.vendors.find(v => v.vendorId === vendorId);
    
    if (!vendorRisk) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    res.json({
      vendor: {
        id: vendorRisk.vendorId,
        name: vendorRisk.name
      },
      risk: {
        score: vendorRisk.score,
        level: vendorRisk.riskLevel,
        impact: vendorRisk.impact,
        likelihood: vendorRisk.likelihood,
        entropy: vendorRisk.identityEntropy,
        abuseSignals: vendorRisk.abuseSignals
      },
      clusters: vendorRisk.clusters,
      identityAttributes: {
        emails: vendorData.emails,
        ipAddresses: vendorData.ipAddresses,
        deviceCount: vendorData.deviceFingerprints.length
      }
    });
  });

  /**
   * GET /api/report/summary
   * Get overall risk assessment summary
   */
  app.get('/api/report/summary', (req, res) => {
    const report = agent.generateReport();
    
    res.json({
      timestamp: report.timestamp,
      vendorCount: report.vendorCount,
      riskSummary: report.riskMatrix.summary,
      clusterCount: report.clusters.count,
      topRisks: report.riskMatrix.vendors.slice(0, 5),
      keyFindings: report.keyFindings
    });
  });

  /**
   * GET /api/report/clusters
   * List all detected coordinated abuse clusters
   */
  app.get('/api/report/clusters', (req, res) => {
    res.json({
      clusters: agent.clusters.map(c => ({
        id: c.clusterId,
        size: c.size,
        density: c.density,
        riskLevel: c.riskLevel,
        members: c.vendorNames,
        signals: c.signals
      }))
    });
  });

  /**
   * GET /api/signals/evaluation
   * Get signal lift analysis and recommendations
   */
  app.get('/api/signals/evaluation', (req, res) => {
    const evaluation = agent.evaluateSignalLift();
    
    res.json({
      signals: evaluation.signals,
      operationalization: evaluation.operationalization,
      recommendations: {
        integrate: evaluation.signals
          .filter(s => s.recommendation.includes('INTEGRATE'))
          .map(s => s.name),
        maintain: evaluation.signals
          .filter(s => s.recommendation.includes('MAINTAIN'))
          .map(s => s.name),
        deprecate: evaluation.signals
          .filter(s => s.recommendation.includes('DEPRECATE'))
          .map(s => s.name)
      }
    });
  });

  /**
   * POST /api/vendor/add
   * Add custom vendor to evaluation
   */
  app.post('/api/vendor/add', (req, res) => {
    const { name, emails, ipAddresses, metadata } = req.body;
    
    const newVendor = {
      vendorId: `vendor_custom_${Date.now()}`,
      name,
      emails: emails || [],
      ipAddresses: ipAddresses || [],
      deviceFingerprints: [],
      metadata: metadata || { accountAge: 0, transactionVolume: 0, verticals: [] }
    };

    agent.vendors.push(newVendor);
    
    // Rebuild graph and recalculate
    agent.identityGraph = agent.buildIdentityGraph();
    agent.clusters = agent.detectClusters();
    agent.riskMatrix = agent.buildRiskMatrix();

    res.json({
      status: 'added',
      vendor: newVendor,
      message: 'Vendor added and re-evaluated'
    });
  });

  return app;
}

// ============================================================================
// EXAMPLE 2: BACKGROUND JOB FOR PERIODIC EVALUATION
// ============================================================================

/**
 * Background job using node-schedule for periodic vendor evaluation
 */
function backgroundJobExample() {
  const schedule = require('node-schedule');
  const { VendorRiskAgent } = require('./vendor_risk_agent.js');

  // Schedule evaluation to run daily at 2 AM
  const job = schedule.scheduleJob('0 2 * * *', async () => {
    console.log('Starting vendor risk evaluation job...');
    
    try {
      const agent = new VendorRiskAgent();
      const report = agent.generateReport();

      // Save report to database
      await saveReportToDatabase(report);

      // Send alerts for critical findings
      const critical = report.riskMatrix.summary.critical;
      if (critical > 0) {
        await sendAlert(`⚠️ ALERT: ${critical} vendors with critical risk detected`, report);
      }

      // Check for new clusters
      if (report.clusters.count > 0) {
        await logClusterDetection(report.clusters);
      }

      console.log(`Job completed: ${report.riskMatrix.summary.critical} critical, ${report.clusters.count} clusters`);
    } catch (error) {
      console.error('Error in background job:', error);
      await logJobFailure(error);
    }
  });

  return job;
}

// ============================================================================
// EXAMPLE 3: REACT COMPONENT FOR DASHBOARD
// ============================================================================

/**
 * React component demonstrating vendor risk dashboard
 */
const vendorRiskDashboardExample = `
import React, { useState, useEffect } from 'react';
import { VendorRiskAgent } from './vendor_risk_agent.js';

function VendorRiskDashboard() {
  const [agent, setAgent] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    // Initialize agent once on component mount
    const newAgent = new VendorRiskAgent();
    setAgent(newAgent);
    setReport(newAgent.generateReport());
  }, []);

  if (!agent) return <div>Loading...</div>;

  const handleVendorSelect = (vendorId) => {
    const vendor = report.riskMatrix.vendors.find(v => v.vendorId === vendorId);
    setSelectedVendor(vendor);
  };

  return (
    <div className="dashboard">
      <h1>Vendor Risk Assessment</h1>

      {/* Risk Summary */}
      <div className="summary-cards">
        <Card title="Total Vendors" value={report.vendorCount} />
        <Card title="Critical Risk" value={report.riskMatrix.summary.critical} color="danger" />
        <Card title="High Risk" value={report.riskMatrix.summary.high} color="warning" />
        <Card title="Clusters Detected" value={report.clusters.count} color="info" />
      </div>

      {/* Risk Matrix Visualization */}
      <div className="risk-matrix">
        <RiskMatrixChart vendors={report.riskMatrix.vendors} />
      </div>

      {/* Vendor List */}
      <div className="vendor-list">
        <h2>Vendor Risk Rankings</h2>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Vendor</th>
              <th>Score</th>
              <th>Risk Level</th>
              <th>Impact</th>
              <th>Likelihood</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {report.riskMatrix.vendors.map((vendor, idx) => (
              <tr 
                key={vendor.vendorId} 
                className={\`risk-\${vendor.riskLevel}\`}
                onClick={() => handleVendorSelect(vendor.vendorId)}
              >
                <td>{idx + 1}</td>
                <td>{vendor.name}</td>
                <td><strong>{vendor.score}</strong></td>
                <td>{vendor.riskLevel.toUpperCase()}</td>
                <td>{vendor.impact}</td>
                <td>{vendor.likelihood}</td>
                <td>
                  <button>Review</button>
                  <button>Flag</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detailed Vendor View */}
      {selectedVendor && (
        <div className="vendor-detail">
          <h2>{selectedVendor.name}</h2>
          <div className="metrics">
            <Metric label="Risk Score" value={selectedVendor.score} />
            <Metric label="Impact" value={selectedVendor.impact} />
            <Metric label="Likelihood" value={selectedVendor.likelihood} />
            <Metric label="Identity Entropy" value={Math.round(selectedVendor.identityEntropy * 100)} suffix="%" />
            <Metric label="Abuse Signals" value={selectedVendor.abuseSignals} />
          </div>
          
          {selectedVendor.clusters.length > 0 && (
            <div className="clusters">
              <h3>Associated Clusters</h3>
              <ul>
                {selectedVendor.clusters.map(clusterId => (
                  <li key={clusterId}>{clusterId}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Key Findings */}
      <div className="findings">
        <h2>Key Findings</h2>
        <ul>
          {report.keyFindings.map((finding, idx) => (
            <li key={idx}>{finding}</li>
          ))}
        </ul>
      </div>

      {/* Signal Evaluation */}
      <div className="signals">
        <h2>Signal Performance</h2>
        <SignalTable signals={report.signals.signals} />
      </div>
    </div>
  );
}

export default VendorRiskDashboard;
`;

// ============================================================================
// EXAMPLE 4: DATABASE SCHEMA FOR PERSISTENCE
// ============================================================================

const databaseSchemaExample = `
-- Vendor Risk Scores Table
CREATE TABLE vendor_risk_scores (
  id BIGSERIAL PRIMARY KEY,
  vendor_id VARCHAR(255) UNIQUE NOT NULL,
  vendor_name VARCHAR(255) NOT NULL,
  risk_score SMALLINT NOT NULL,
  risk_level VARCHAR(50) NOT NULL,
  impact_score SMALLINT NOT NULL,
  likelihood_score SMALLINT NOT NULL,
  identity_entropy DECIMAL(3,2) NOT NULL,
  abuse_signal_count SMALLINT NOT NULL,
  evaluation_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_risk_score (risk_score DESC),
  INDEX idx_risk_level (risk_level),
  INDEX idx_timestamp (evaluation_timestamp DESC)
);

-- Identity Attributes Table
CREATE TABLE vendor_identity_attributes (
  id BIGSERIAL PRIMARY KEY,
  vendor_id VARCHAR(255) NOT NULL,
  attribute_type VARCHAR(50) NOT NULL,
  attribute_value VARCHAR(255) NOT NULL,
  discovered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_vendor_attr (vendor_id, attribute_type, attribute_value),
  FOREIGN KEY (vendor_id) REFERENCES vendor_risk_scores(vendor_id),
  INDEX idx_vendor_id (vendor_id),
  INDEX idx_attribute (attribute_type, attribute_value)
);

-- Coordinated Abuse Clusters Table
CREATE TABLE coordinated_clusters (
  id BIGSERIAL PRIMARY KEY,
  cluster_id VARCHAR(255) UNIQUE NOT NULL,
  cluster_size SMALLINT NOT NULL,
  cluster_density DECIMAL(3,2) NOT NULL,
  risk_level VARCHAR(50) NOT NULL,
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  investigated BOOLEAN DEFAULT FALSE,
  investigation_notes TEXT,
  INDEX idx_risk_level (risk_level),
  INDEX idx_detected_at (detected_at DESC)
);

-- Cluster Membership Table
CREATE TABLE cluster_members (
  id BIGSERIAL PRIMARY KEY,
  cluster_id VARCHAR(255) NOT NULL,
  vendor_id VARCHAR(255) NOT NULL,
  UNIQUE KEY uq_cluster_member (cluster_id, vendor_id),
  FOREIGN KEY (cluster_id) REFERENCES coordinated_clusters(cluster_id),
  FOREIGN KEY (vendor_id) REFERENCES vendor_risk_scores(vendor_id),
  INDEX idx_cluster_id (cluster_id),
  INDEX idx_vendor_id (vendor_id)
);

-- Cross-Vendor Links Table
CREATE TABLE cross_vendor_links (
  id BIGSERIAL PRIMARY KEY,
  vendor_a_id VARCHAR(255) NOT NULL,
  vendor_b_id VARCHAR(255) NOT NULL,
  link_type VARCHAR(100) NOT NULL,
  link_strength DECIMAL(3,2) NOT NULL,
  shared_resource VARCHAR(255),
  discovered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_link (vendor_a_id, vendor_b_id, link_type),
  FOREIGN KEY (vendor_a_id) REFERENCES vendor_risk_scores(vendor_id),
  FOREIGN KEY (vendor_b_id) REFERENCES vendor_risk_scores(vendor_id),
  INDEX idx_link_type (link_type),
  INDEX idx_discovered_at (discovered_at DESC)
);

-- Signal Evaluation History Table
CREATE TABLE signal_evaluation_history (
  id BIGSERIAL PRIMARY KEY,
  signal_name VARCHAR(255) NOT NULL,
  coverage DECIMAL(3,2) NOT NULL,
  precision DECIMAL(3,2) NOT NULL,
  lift DECIMAL(4,3) NOT NULL,
  status VARCHAR(50) NOT NULL,
  evaluation_date DATE NOT NULL,
  recommendation VARCHAR(255),
  UNIQUE KEY uq_signal_date (signal_name, evaluation_date),
  INDEX idx_signal_name (signal_name),
  INDEX idx_evaluation_date (evaluation_date DESC),
  INDEX idx_lift (lift DESC)
);

-- Reports Archive Table
CREATE TABLE evaluation_reports (
  id BIGSERIAL PRIMARY KEY,
  report_timestamp TIMESTAMP NOT NULL,
  vendor_count SMALLINT NOT NULL,
  critical_count SMALLINT NOT NULL,
  high_count SMALLINT NOT NULL,
  cluster_count SMALLINT NOT NULL,
  report_json LONGTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_timestamp (report_timestamp DESC)
);
`;

// ============================================================================
// EXAMPLE 5: ALERTING & NOTIFICATION SYSTEM
// ============================================================================

function alertingSystemExample() {
  const { VendorRiskAgent } = require('./vendor_risk_agent.js');

  class VendorRiskAlertManager {
    constructor() {
      this.alertThresholds = {
        criticalRisk: 85,
        clusterSize: 5,
        identityEntropy: 0.8,
        abuseSignals: 5
      };
    }

    generateAlerts(report) {
      const alerts = [];

      // Critical risk alerts
      report.riskMatrix.vendors.forEach(vendor => {
        if (vendor.score >= this.alertThresholds.criticalRisk) {
          alerts.push({
            severity: 'CRITICAL',
            type: 'high_risk_vendor',
            vendor: vendor.name,
            score: vendor.score,
            message: \`Vendor '\${vendor.name}' scored \${vendor.score}/100 - CRITICAL risk\`,
            actionItems: ['Immediate investigation', 'Consider suspension', 'Contact vendor'],
            timestamp: new Date()
          });
        }
      });

      // Large cluster alerts
      report.clusters.details.forEach(cluster => {
        if (cluster.size >= this.alertThresholds.clusterSize) {
          alerts.push({
            severity: 'HIGH',
            type: 'large_cluster',
            clusterId: cluster.id,
            size: cluster.size,
            message: \`Detected large coordinated abuse cluster with \${cluster.size} vendors\`,
            actionItems: ['Review cluster members', 'Analyze shared infrastructure', 'Escalate to fraud team'],
            timestamp: new Date()
          });
        }
      });

      // High entropy alerts
      report.riskMatrix.vendors.forEach(vendor => {
        if (vendor.identityEntropy >= this.alertThresholds.identityEntropy) {
          alerts.push({
            severity: 'MEDIUM',
            type: 'high_entropy',
            vendor: vendor.name,
            entropy: vendor.identityEntropy,
            message: \`Vendor '\${vendor.name}' has high identity entropy (\${(vendor.identityEntropy * 100).toFixed(0)}%)\`,
            actionItems: ['Verify identity attributes', 'Cross-reference with known accounts'],
            timestamp: new Date()
          });
        }
      });

      return alerts;
    }

    sendAlerts(alerts) {
      const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL');
      const highAlerts = alerts.filter(a => a.severity === 'HIGH');

      if (criticalAlerts.length > 0) {
        this.sendToSlack(criticalAlerts, 'critical');
        this.sendEmailAlert(criticalAlerts, 'critical');
        this.createJiraTickets(criticalAlerts);
      }

      if (highAlerts.length > 0) {
        this.sendToSlack(highAlerts, 'high');
      }

      return {
        critical: criticalAlerts.length,
        high: highAlerts.length,
        total: alerts.length,
        sent: true
      };
    }

    sendToSlack(alerts, channel) {
      // Implementation: Send to Slack webhook
      console.log(\`Sending \${alerts.length} \${channel} alerts to Slack\`);
    }

    sendEmailAlert(alerts, severity) {
      // Implementation: Send email notifications
      console.log(\`Sending \${alerts.length} \${severity} alerts via email\`);
    }

    createJiraTickets(alerts) {
      // Implementation: Create Jira tickets for critical alerts
      console.log(\`Creating \${alerts.length} Jira tickets for critical alerts\`);
    }
  }

  return VendorRiskAlertManager;
}

// ============================================================================
// EXAMPLE 6: INTEGRATION WITH EXISTING VENDOR ONBOARDING
// ============================================================================

function vendorOnboardingIntegrationExample() {
  const { VendorRiskAgent } = require('./vendor_risk_agent.js');

  /**
   * Enhanced vendor onboarding with risk assessment
   */
  async function createVendorWithRiskAssessment(vendorData) {
    const agent = new VendorRiskAgent();

    // 1. Create vendor in system
    const vendor = await createVendorInDatabase(vendorData);

    // 2. Extract identity attributes
    const identityAttributes = {
      emails: extractEmails(vendorData),
      ipAddresses: extractIPAddresses(vendorData),
      deviceFingerprints: extractDeviceInfo(vendorData)
    };

    // 3. Add to risk assessment
    const enrichedVendor = {
      vendorId: vendor.id,
      name: vendor.name,
      ...identityAttributes,
      metadata: {
        registrationDate: new Date(),
        transactionVolume: 0,
        accountAge: 0,
        verticals: vendorData.verticals || []
      }
    };

    agent.vendors.push(enrichedVendor);
    agent.identityGraph = agent.buildIdentityGraph();
    agent.clusters = agent.detectClusters();
    agent.riskMatrix = agent.buildRiskMatrix();

    // 4. Get initial risk assessment
    const riskAssessment = agent.riskMatrix.vendors.find(v => v.vendorId === vendor.id);

    // 5. Make onboarding decision
    if (riskAssessment.riskLevel === 'critical') {
      return {
        status: 'rejected',
        reason: 'Critical risk score',
        details: riskAssessment,
        requiresManualReview: true
      };
    } else if (riskAssessment.riskLevel === 'high') {
      return {
        status: 'pending_review',
        reason: 'High risk score requires manual approval',
        details: riskAssessment,
        requiresApproval: true
      };
    } else {
      // Auto-approve for medium/low risk
      return {
        status: 'approved',
        reason: 'Passed automated risk assessment',
        details: riskAssessment,
        requiresApproval: false
      };
    }
  }

  return { createVendorWithRiskAssessment };
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  expressIntegrationExample,
  backgroundJobExample,
  vendorRiskDashboardExample,
  databaseSchemaExample,
  alertingSystemExample,
  vendorOnboardingIntegrationExample
};

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/*
// 1. Start Express server with risk assessment API
const app = expressIntegrationExample();
app.listen(3000, () => console.log('Risk API running on :3000'));

// 2. Use in background processing
const job = backgroundJobExample();

// 3. In React application
import VendorRiskDashboard from './components/VendorRiskDashboard';

// 4. Use alerting system
const alertManager = new (alertingSystemExample())();
const alerts = alertManager.generateAlerts(report);
alertManager.sendAlerts(alerts);

// 5. Use in vendor onboarding
const { createVendorWithRiskAssessment } = vendorOnboardingIntegrationExample();
const result = await createVendorWithRiskAssessment({
  name: 'NewVendor Inc',
  emails: ['contact@newvendor.com'],
  verticals: ['Payment', 'E-commerce']
});
*/
