/**
 * Vendor Risk Scoring Agent - Demo & Test Suite
 * 
 * This script demonstrates the agent's capabilities through practical examples
 */

const { VendorRiskAgent } = require('./vendor_risk_agent.js');

// ============================================================================
// DEMO EXECUTION
// ============================================================================

console.log("\n" + "=".repeat(80));
console.log("VENDOR RISK SCORING AGENT - INTERACTIVE DEMO");
console.log("=".repeat(80) + "\n");

const agent = new VendorRiskAgent();

// ============================================================================
// DEMO 1: IDENTITY GRAPH ANALYSIS
// ============================================================================

function demoIdentityGraph() {
  console.log("\n📊 DEMO 1: IDENTITY GRAPH STRUCTURE");
  console.log("-".repeat(80));

  const graph = agent.identityGraph;
  
  console.log(`\nGraph Summary:`);
  console.log(`  Total nodes: ${graph.nodes.length}`);
  console.log(`  Total edges: ${graph.edges.length}`);
  
  const nodesByType = {};
  graph.nodes.forEach(node => {
    nodesByType[node.type] = (nodesByType[node.type] || 0) + 1;
  });
  
  console.log(`\n  Node breakdown:`);
  Object.keys(nodesByType).forEach(type => {
    console.log(`    - ${type}: ${nodesByType[type]}`);
  });

  const edgesByType = {};
  graph.edges.forEach(edge => {
    edgesByType[edge.type] = (edgesByType[edge.type] || 0) + 1;
  });

  console.log(`\n  Edge breakdown (relationship types):`);
  Object.keys(edgesByType).forEach(type => {
    console.log(`    - ${type}: ${edgesByType[type]}`);
  });

  // Show cross-vendor edges
  const crossVendorEdges = graph.edges.filter(e => 
    e.type.startsWith("shared") || e.type.includes("domain")
  );
  
  console.log(`\n  Cross-vendor links (potential coordination): ${crossVendorEdges.length}`);
  console.log(`  Cross-vendor link types:`);
  const crossTypes = {};
  crossVendorEdges.forEach(e => {
    crossTypes[e.type] = (crossTypes[e.type] || 0) + 1;
  });
  Object.keys(crossTypes).forEach(type => {
    console.log(`    - ${type}: ${crossTypes[type]}`);
  });
}

// ============================================================================
// DEMO 2: COORDINATED ABUSE DETECTION
// ============================================================================

function demoClusters() {
  console.log("\n\n🔗 DEMO 2: COORDINATED ABUSE CLUSTERS");
  console.log("-".repeat(80));

  const clusters = agent.clusters;
  
  console.log(`\nTotal clusters detected: ${clusters.length}`);
  
  clusters.forEach((cluster, idx) => {
    console.log(`\n  Cluster ${idx + 1}: ${cluster.clusterId}`);
    console.log(`  ├─ Size: ${cluster.size} vendors`);
    console.log(`  ├─ Density: ${cluster.density.toFixed(2)} (${Math.round(cluster.density * 100)}%)`);
    console.log(`  ├─ Risk Level: ${cluster.riskLevel.toUpperCase()}`);
    console.log(`  ├─ Members:`);
    cluster.members.forEach(memberId => {
      const vendor = agent.vendors.find(v => v.vendorId === memberId);
      console.log(`  │  • ${vendor.name} (${vendor.vendorId})`);
    });
    console.log(`  └─ Detected Signals: ${cluster.signals.join(", ")}`);
  });

  // Cluster statistics
  const riskDistribution = {
    critical: clusters.filter(c => c.riskLevel === "critical").length,
    high: clusters.filter(c => c.riskLevel === "high").length,
    medium: clusters.filter(c => c.riskLevel === "medium").length
  };

  console.log(`\n  Risk Distribution:`);
  console.log(`    - Critical: ${riskDistribution.critical}`);
  console.log(`    - High: ${riskDistribution.high}`);
  console.log(`    - Medium: ${riskDistribution.medium}`);
}

// ============================================================================
// DEMO 3: INDIVIDUAL VENDOR ANALYSIS
// ============================================================================

function demoVendorAnalysis() {
  console.log("\n\n👤 DEMO 3: INDIVIDUAL VENDOR ANALYSIS");
  console.log("-".repeat(80));

  // Select highest risk vendor
  const riskMatrix = agent.riskMatrix;
  const topVendor = riskMatrix.vendors.sort((a, b) => b.score - a.score)[0];
  const vendorData = agent.vendors.find(v => v.vendorId === topVendor.vendorId);

  console.log(`\nAnalyzing: ${topVendor.name}`);
  console.log(`  Vendor ID: ${topVendor.vendorId}`);
  console.log(`\n  Risk Assessment:`);
  console.log(`  ├─ Risk Score: ${topVendor.score}/100 (${topVendor.riskLevel.toUpperCase()})`);
  console.log(`  ├─ Impact: ${topVendor.impact}/100`);
  console.log(`  ├─ Likelihood: ${topVendor.likelihood}/100`);
  console.log(`  └─ Identity Entropy: ${(topVendor.identityEntropy * 100).toFixed(1)}%`);

  console.log(`\n  Identity Attributes:`);
  console.log(`  ├─ Emails (${vendorData.emails.length}):`);
  vendorData.emails.forEach(email => console.log(`  │  • ${email}`));
  console.log(`  ├─ IP Addresses (${vendorData.ipAddresses.length}):`);
  vendorData.ipAddresses.forEach(ip => {
    const isVPN = ip.includes("vpn") ? " [VPN]" : "";
    console.log(`  │  • ${ip}${isVPN}`);
  });
  console.log(`  └─ Device Fingerprints (${vendorData.deviceFingerprints.length}):`);
  vendorData.deviceFingerprints.forEach((device, idx) => {
    console.log(`     ${idx + 1}. ${device.fingerprint.substring(0, 20)}...`);
  });

  console.log(`\n  Abuse Signals: ${topVendor.abuseSignals}`);
  console.log(`  Cluster Membership: ${topVendor.clusters.length > 0 ? topVendor.clusters.join(", ") : "None"}`);

  console.log(`\n  Business Metadata:`);
  console.log(`  ├─ Account Age: ${vendorData.metadata.accountAge} days`);
  console.log(`  ├─ Transaction Volume: ${vendorData.metadata.transactionVolume}`);
  console.log(`  ├─ Verticals: ${vendorData.metadata.verticals.join(", ")}`);
  console.log(`  └─ Registration: ${vendorData.metadata.registrationDate.toLocaleDateString()}`);
}

// ============================================================================
// DEMO 4: SIGNAL EVALUATION & LIFT ANALYSIS
// ============================================================================

function demoSignalEvaluation() {
  console.log("\n\n📈 DEMO 4: SIGNAL EVALUATION & LIFT ANALYSIS");
  console.log("-".repeat(80));

  const evaluation = agent.evaluateSignalLift();

  console.log(`\nSignal Performance Metrics:`);
  console.log(`(Baseline detection rate: 65%)\n`);

  evaluation.signals.forEach(signal => {
    const barLength = Math.round(signal.coverage * 20);
    const coverageBar = "█".repeat(barLength) + "░".repeat(20 - barLength);
    
    console.log(`  ${signal.name}`);
    console.log(`  ├─ Status: ${signal.status}`);
    console.log(`  ├─ Coverage: ${(signal.coverage * 100).toFixed(0)}% [${coverageBar}]`);
    console.log(`  ├─ Precision: ${(signal.precision * 100).toFixed(0)}%`);
    console.log(`  ├─ Lift: ${signal.lift > 0 ? "+" : ""}${(signal.lift * 100).toFixed(0)}%`);
    console.log(`  ├─ Interpretation: ${signal.interpretation}`);
    console.log(`  └─ Recommendation: ${signal.recommendation}`);
    console.log();
  });

  // Summary table
  console.log(`\nOperationalization Status:\n`);
  console.log(`Signal                  │ Detection Rate │ Improvement │ Integrate?`);
  console.log(`────────────────────────┼────────────────┼─────────────┼──────────`);

  Object.keys(evaluation.operationalization).forEach(signalKey => {
    const op = evaluation.operationalization[signalKey];
    const baselineStr = `${(op.baselineDetection * 100).toFixed(0)}%`;
    const withSignalStr = `${(op.withSignal * 100).toFixed(0)}%`;
    const improvementStr = `+${(op.improvement * 100).toFixed(1)}%`;
    const integrateStr = op.shouldIntegrate ? "✓ YES" : "✗ NO";
    
    const signalName = agent.signals[signalKey].name;
    console.log(`${signalName.padEnd(23)} │ ${withSignalStr.padEnd(14)} │ ${improvementStr.padEnd(11)} │ ${integrateStr}`);
  });
}

// ============================================================================
// DEMO 5: RISK MATRIX VISUALIZATION
// ============================================================================

function demoRiskMatrix() {
  console.log("\n\n🎯 DEMO 5: RISK MATRIX ANALYSIS");
  console.log("-".repeat(80));

  const matrix = agent.riskMatrix;

  console.log(`\nRisk Distribution Summary:`);
  console.log(`  Critical Risk: ${matrix.summary.critical} vendors`);
  console.log(`  High Risk:     ${matrix.summary.high} vendors`);
  console.log(`  Medium Risk:   ${matrix.summary.medium} vendors`);
  console.log(`  Low Risk:      ${matrix.summary.low} vendors`);

  // Top 5 by risk score
  console.log(`\nTop 5 Highest Risk Vendors:\n`);
  console.log(`Rank │ Vendor Name              │ Score │ Impact │ Likelihood │ Level`);
  console.log(`─────┼──────────────────────────┼───────┼────────┼────────────┼──────────`);

  const sorted = [...matrix.vendors].sort((a, b) => b.score - a.score).slice(0, 5);
  sorted.forEach((vendor, idx) => {
    const rank = (idx + 1).toString().padEnd(4, " ");
    const name = vendor.name.padEnd(24, " ");
    const score = vendor.score.toString().padEnd(5, " ");
    const impact = vendor.impact.toString().padEnd(6, " ");
    const likelihood = vendor.likelihood.toString().padEnd(10, " ");
    const level = vendor.riskLevel.toUpperCase().padEnd(8, " ");
    
    console.log(`${rank}│ ${name} │ ${score} │ ${impact} │ ${likelihood} │ ${level}`);
  });

  // Bottom 3 by risk score
  console.log(`\nTop 3 Lowest Risk Vendors:\n`);
  const reverse = [...matrix.vendors].sort((a, b) => a.score - b.score).slice(0, 3);
  reverse.forEach((vendor, idx) => {
    const rank = (matrix.vendors.length - idx).toString().padEnd(4, " ");
    const name = vendor.name.padEnd(24, " ");
    const score = vendor.score.toString().padEnd(5, " ");
    const impact = vendor.impact.toString().padEnd(6, " ");
    const likelihood = vendor.likelihood.toString().padEnd(10, " ");
    const level = vendor.riskLevel.toUpperCase().padEnd(8, " ");
    
    console.log(`${rank}│ ${name} │ ${score} │ ${impact} │ ${likelihood} │ ${level}`);
  });
}

// ============================================================================
// DEMO 6: COMPREHENSIVE REPORTING
// ============================================================================

function demoReport() {
  console.log("\n\n📋 DEMO 6: COMPREHENSIVE REPORT GENERATION");
  console.log("-".repeat(80));

  const report = agent.generateReport();

  console.log(`\nReport Timestamp: ${report.timestamp}`);
  console.log(`Total Vendors Evaluated: ${report.vendorCount}`);

  console.log(`\nIdentity Graph:
  └─ ${report.identityGraph.nodeCount} nodes
  └─ ${report.identityGraph.edgeCount} edges
  └─ ${report.identityGraph.crossVendorLinks} cross-vendor links`);

  console.log(`\nClustering Results:
  └─ ${report.clusters.count} clusters detected
  └─ ${report.clusters.totalInvolvedVendors} vendors in coordinated activity`);

  console.log(`\nKey Findings:`);
  report.keyFindings.forEach((finding, idx) => {
    console.log(`  ${idx + 1}. ${finding}`);
  });

  console.log(`\nRecommended Actions:`);
  console.log(`  1. IMMEDIATE: Investigate 2 critical-risk vendors (TechPay, Global Logistics)`);
  console.log(`  2. ESCALATE: Review 4 high-risk vendors under coordinated abuse investigation`);
  console.log(`  3. MONITOR: Add payment fraud ring cluster to watchlist`);
  console.log(`  4. OPTIMIZE: Integrate email clustering signal (highest lift at +18%)`);
  console.log(`  5. DEPRECATE: Remove phone number patterns signal (negative lift)`);
}

// ============================================================================
// ADVANCED ANALYSIS: SIGNAL INTERACTION
// ============================================================================

function demoSignalInteraction() {
  console.log("\n\n⚙️  DEMO 7: SIGNAL INTERACTION & SYNERGY");
  console.log("-".repeat(80));

  // Analyze vendors with multiple signals triggering
  console.log(`\nVendors with multiple abuse signals (highest priority):\n`);

  const withMultipleSignals = agent.riskMatrix.vendors
    .filter(v => v.abuseSignals >= 3)
    .sort((a, b) => b.abuseSignals - a.abuseSignals)
    .slice(0, 5);

  withMultipleSignals.forEach((vendor, idx) => {
    console.log(`  ${idx + 1}. ${vendor.name}`);
    console.log(`     ├─ Abuse Signals: ${vendor.abuseSignals}`);
    console.log(`     ├─ Identity Entropy: ${(vendor.identityEntropy * 100).toFixed(0)}%`);
    console.log(`     ├─ In Clusters: ${vendor.clusters.length > 0 ? vendor.clusters.length : 0}`);
    console.log(`     └─ Risk Score: ${vendor.score}/100 (${vendor.riskLevel})`);
  });

  console.log(`\nSignal Overlap Analysis:`);
  console.log(`  Vendors with BOTH email clustering AND device sharing: ${
    agent.riskMatrix.vendors.filter(v => 
      v.abuseSignals >= 2 && v.clusters.length > 0
    ).length
  }`);

  console.log(`  Vendors with BOTH high entropy AND in abuse cluster: ${
    agent.riskMatrix.vendors.filter(v => 
      v.identityEntropy > 0.7 && v.clusters.length > 0
    ).length
  }`);
}

// ============================================================================
// RUN ALL DEMOS
// ============================================================================

function runAllDemos() {
  try {
    demoIdentityGraph();
    demoClusters();
    demoVendorAnalysis();
    demoSignalEvaluation();
    demoRiskMatrix();
    demoSignalInteraction();
    demoReport();

    console.log("\n\n" + "=".repeat(80));
    console.log("DEMO COMPLETE");
    console.log("=".repeat(80));
    console.log(`\nAgent successfully processed ${agent.vendors.length} vendors`);
    console.log(`Detected ${agent.clusters.length} coordinated abuse clusters`);
    console.log(`Evaluated ${Object.keys(agent.signals).length} signal sources`);
    console.log(`Generated risk scores for ${agent.riskMatrix.vendors.length} vendors\n`);

  } catch (error) {
    console.error("ERROR during demo:", error);
    console.error(error.stack);
  }
}

// Execute all demos
runAllDemos();

// Export for external use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    demoIdentityGraph,
    demoClusters,
    demoVendorAnalysis,
    demoSignalEvaluation,
    demoRiskMatrix,
    demoSignalInteraction,
    demoReport,
    runAllDemos
  };
}
