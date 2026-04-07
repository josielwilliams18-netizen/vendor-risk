/**
 * Vendor Risk Scoring Agent
 * 
 * Automated system for evaluating third-party vendor risk using:
 * - Graph-based identity and account linking
 * - Coordinated abuse detection via clustering
 * - Multi-signal evaluation framework
 * - Risk matrix assessment (impact vs likelihood)
 */

// ============================================================================
// DATA STRUCTURES & MOCK DATA
// ============================================================================

class VendorRiskAgent {
  constructor() {
    this.vendors = this.generateMockVendors();
    this.identityGraph = this.buildIdentityGraph();
    this.signals = this.generateSignalData();
    this.clusters = this.detectClusters();
    this.riskMatrix = this.buildRiskMatrix();
  }

  // ========================================================================
  // MOCK DATA GENERATION
  // ========================================================================

  generateMockVendors() {
    const vendorNames = [
      "TechPay Solutions",
      "Global Logistics",
      "CloudBridge Inc",
      "PayFlow Networks",
      "Digital Assets Corp",
      "SecureVend Ltd",
      "Express Partners",
      "FinTech Gateway",
      "Integration Labs",
      "Cross-Border Trade",
      "Analytics Engine",
      "Compliance Systems"
    ];

    return vendorNames.map((name, idx) => ({
      vendorId: `vendor_${String(idx + 1).padStart(3, '0')}`,
      name: name,
      emails: this.generateEmails(idx),
      ipAddresses: this.generateIPs(idx),
      deviceFingerprints: this.generateDeviceFingerprints(idx),
      metadata: {
        registrationDate: new Date(2023, Math.random() * 12, Math.random() * 28),
        transactionVolume: Math.floor(Math.random() * 10000) + 100,
        accountAge: Math.floor(Math.random() * 365) + 1,
        verticals: this.pickRandomVerticals()
      }
    }));
  }

  generateEmails(vendorIdx) {
    // Create some email clustering to simulate account linking
    const baseDomains = [
      "techmail.com",
      "globalnet.io",
      "fastpay.co",
      "vendor-group.net",
      "shared-infrastructure.io",
      "privacy-proxy.me",
      "anon-email.cloud"
    ];

    const numEmails = 2 + Math.floor(Math.random() * 3);
    const emails = [];
    
    // Sometimes use same domain (clustering signal)
    const sharedDomain = baseDomains[vendorIdx % baseDomains.length];
    const shouldCluster = Math.random() < 0.4;
    
    for (let i = 0; i < numEmails; i++) {
      const domain = shouldCluster && i > 0 ? sharedDomain : baseDomains[Math.floor(Math.random() * baseDomains.length)];
      emails.push(`user_${vendorIdx}_${i}@${domain}`);
    }
    return emails;
  }

  generateIPs(vendorIdx) {
    const ips = [];
    const numIPs = 1 + Math.floor(Math.random() * 3);
    
    // Some vendors use VPN (suspicious signal)
    const useVPN = Math.random() < 0.35;
    
    for (let i = 0; i < numIPs; i++) {
      let ip;
      if (useVPN && i > 0) {
        ip = `vpn-${Math.floor(Math.random() * 50)}.anonymous-proxy.net`;
      } else {
        ip = `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
      }
      ips.push(ip);
    }
    return ips;
  }

  generateDeviceFingerprints(vendorIdx) {
    const devices = [];
    const numDevices = 1 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < numDevices; i++) {
      devices.push({
        fingerprint: `fp_${vendorIdx}_${i}_${Math.random().toString(36).substring(7)}`,
        userAgent: this.randomUserAgent(),
        canvas: `canvas_${Math.random().toString(36).substring(7)}`,
        webGL: `webgl_${Math.random().toString(36).substring(7)}`
      });
    }
    return devices;
  }

  randomUserAgent() {
    const agents = [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)",
      "Mozilla/5.0 (Linux; Android 12; SM-G991B)"
    ];
    return agents[Math.floor(Math.random() * agents.length)];
  }

  pickRandomVerticals() {
    const verticals = ["Payment", "Logistics", "Software", "Finance", "E-commerce"];
    const count = 1 + Math.floor(Math.random() * 2);
    return verticals.sort(() => Math.random() - 0.5).slice(0, count);
  }

  // ========================================================================
  // IDENTITY GRAPH CONSTRUCTION
  // ========================================================================

  buildIdentityGraph() {
    const graph = {
      nodes: [],
      edges: [],
      entityMap: new Map() // For fast lookup
    };

    // Create nodes for each identity attribute
    this.vendors.forEach((vendor, idx) => {
      // Email nodes
      vendor.emails.forEach(email => {
        const emailId = `email_${email}`;
        graph.nodes.push({ id: emailId, type: "email", value: email, vendorId: vendor.vendorId });
        graph.entityMap.set(emailId, vendor.vendorId);
      });

      // IP nodes
      vendor.ipAddresses.forEach(ip => {
        const ipId = `ip_${ip}`;
        graph.nodes.push({ id: ipId, type: "ip", value: ip, vendorId: vendor.vendorId });
        graph.entityMap.set(ipId, vendor.vendorId);
      });

      // Device nodes
      vendor.deviceFingerprints.forEach(device => {
        const deviceId = `device_${device.fingerprint}`;
        graph.nodes.push({ id: deviceId, type: "device", value: device.fingerprint, vendorId: vendor.vendorId });
        graph.entityMap.set(deviceId, vendor.vendorId);
      });

      // Vendor node
      const vendorNodeId = `vendor_node_${vendor.vendorId}`;
      graph.nodes.push({ id: vendorNodeId, type: "vendor", value: vendor.name, vendorId: vendor.vendorId });
      graph.entityMap.set(vendorNodeId, vendor.vendorId);
    });

    // Create edges within vendor (strong links)
    this.vendors.forEach(vendor => {
      const vendorNodeId = `vendor_node_${vendor.vendorId}`;

      vendor.emails.forEach(email => {
        graph.edges.push({
          source: vendorNodeId,
          target: `email_${email}`,
          weight: 0.9,
          type: "owns_email"
        });
      });

      vendor.ipAddresses.forEach(ip => {
        graph.edges.push({
          source: vendorNodeId,
          target: `ip_${ip}`,
          weight: 0.85,
          type: "uses_ip"
        });
      });

      vendor.deviceFingerprints.forEach(device => {
        graph.edges.push({
          source: vendorNodeId,
          target: `device_${device.fingerprint}`,
          weight: 0.8,
          type: "uses_device"
        });
      });
    });

    // Create cross-vendor edges (account linking signals)
    this.createCrossVendorLinks(graph);

    return graph;
  }

  createCrossVendorLinks(graph) {
    // Find shared email domains
    const emailsByDomain = {};
    this.vendors.forEach(vendor => {
      vendor.emails.forEach(email => {
        const domain = email.split("@")[1];
        if (!emailsByDomain[domain]) emailsByDomain[domain] = [];
        emailsByDomain[domain].push(vendor.vendorId);
      });
    });

    // Link vendors sharing email domains
    Object.keys(emailsByDomain).forEach(domain => {
      const vendorIds = [...new Set(emailsByDomain[domain])];
      if (vendorIds.length > 1) {
        for (let i = 0; i < vendorIds.length; i++) {
          for (let j = i + 1; j < vendorIds.length; j++) {
            graph.edges.push({
              source: `vendor_node_${vendorIds[i]}`,
              target: `vendor_node_${vendorIds[j]}`,
              weight: 0.6,
              type: "shared_email_domain",
              metadata: { domain }
            });
          }
        }
      }
    });

    // Find shared IPs
    const ipsByAddress = {};
    this.vendors.forEach(vendor => {
      vendor.ipAddresses.forEach(ip => {
        if (!ipsByAddress[ip]) ipsByAddress[ip] = [];
        ipsByAddress[ip].push(vendor.vendorId);
      });
    });

    Object.keys(ipsByAddress).forEach(ip => {
      const vendorIds = [...new Set(ipsByAddress[ip])];
      if (vendorIds.length > 1) {
        for (let i = 0; i < vendorIds.length; i++) {
          for (let j = i + 1; j < vendorIds.length; j++) {
            graph.edges.push({
              source: `vendor_node_${vendorIds[i]}`,
              target: `vendor_node_${vendorIds[j]}`,
              weight: 0.75,
              type: "shared_ip",
              metadata: { ip }
            });
          }
        }
      }
    });

    // Find shared devices
    const devicesByFingerprint = {};
    this.vendors.forEach(vendor => {
      vendor.deviceFingerprints.forEach(device => {
        const fp = device.fingerprint;
        if (!devicesByFingerprint[fp]) devicesByFingerprint[fp] = [];
        devicesByFingerprint[fp].push(vendor.vendorId);
      });
    });

    Object.keys(devicesByFingerprint).forEach(fp => {
      const vendorIds = [...new Set(devicesByFingerprint[fp])];
      if (vendorIds.length > 1) {
        for (let i = 0; i < vendorIds.length; i++) {
          for (let j = i + 1; j < vendorIds.length; j++) {
            graph.edges.push({
              source: `vendor_node_${vendorIds[i]}`,
              target: `vendor_node_${vendorIds[j]}`,
              weight: 0.7,
              type: "shared_device",
              metadata: { fingerprint: fp }
            });
          }
        }
      }
    });
  }

  // ========================================================================
  // COORDINATED ABUSE DETECTION
  // ========================================================================

  detectClusters() {
    // Build adjacency for vendors only
    const vendorGraph = {};
    const vendorIds = new Set();

    this.vendors.forEach(v => vendorIds.add(v.vendorId));

    vendorIds.forEach(id => {
      vendorGraph[id] = new Set();
    });

    // Add cross-vendor edges
    this.identityGraph.edges.forEach(edge => {
      const sourceVendor = edge.source.replace("vendor_node_", "");
      const targetVendor = edge.target.replace("vendor_node_", "");

      if (vendorIds.has(sourceVendor) && vendorIds.has(targetVendor)) {
        vendorGraph[sourceVendor].add(targetVendor);
        vendorGraph[targetVendor].add(sourceVendor);
      }
    });

    // Community detection (simplified Louvain-like approach)
    const visited = new Set();
    const clusters = [];

    const dfs = (vendorId, cluster, visited) => {
      visited.add(vendorId);
      cluster.push(vendorId);

      vendorGraph[vendorId].forEach(neighbor => {
        if (!visited.has(neighbor)) {
          dfs(neighbor, cluster, visited);
        }
      });
    };

    vendorIds.forEach(vendorId => {
      if (!visited.has(vendorId)) {
        const cluster = [];
        dfs(vendorId, cluster, visited);
        if (cluster.length > 1) {
          clusters.push(cluster);
        }
      }
    });

    // Enrich clusters with metrics
    return clusters.map((cluster, idx) => {
      const vendorNames = cluster.map(id => this.vendors.find(v => v.vendorId === id)?.name);
      
      // Calculate cluster density
      let edgeCount = 0;
      for (let i = 0; i < cluster.length; i++) {
        for (let j = i + 1; j < cluster.length; j++) {
          if (vendorGraph[cluster[i]].has(cluster[j])) {
            edgeCount++;
          }
        }
      }
      const maxEdges = (cluster.length * (cluster.length - 1)) / 2;
      const density = maxEdges > 0 ? edgeCount / maxEdges : 0;

      return {
        clusterId: `cluster_${idx}`,
        members: cluster,
        vendorNames: vendorNames,
        size: cluster.length,
        density: Math.round(density * 100) / 100,
        riskLevel: density > 0.6 ? "critical" : density > 0.4 ? "high" : "medium",
        signals: this.extractClusterSignals(cluster)
      };
    });
  }

  extractClusterSignals(cluster) {
    const signals = [];

    // Payment fraud ring
    if (cluster.some(id => this.vendors.find(v => v.vendorId === id)?.metadata.verticals.includes("Payment"))) {
      signals.push("Payment fraud ring");
    }

    // Bot network
    const vpnCount = cluster.reduce((sum, id) => {
      return sum + this.vendors.find(v => v.vendorId === id).ipAddresses.filter(ip => ip.includes("vpn")).length;
    }, 0);
    if (vpnCount > cluster.length) {
      signals.push("Bot network (VPN-based)");
    }

    // Shared infrastructure
    const sharedDomains = this.countSharedEmailDomains(cluster);
    if (sharedDomains > 0) {
      signals.push("Shared infrastructure");
    }

    // Device fingerprint overlap
    const deviceOverlap = this.countSharedDevices(cluster);
    if (deviceOverlap > 0) {
      signals.push("Device fingerprint overlap");
    }

    return signals.length > 0 ? signals : ["Coordinated activity"];
  }

  countSharedEmailDomains(cluster) {
    const domains = {};
    cluster.forEach(vendorId => {
      const vendor = this.vendors.find(v => v.vendorId === vendorId);
      vendor.emails.forEach(email => {
        const domain = email.split("@")[1];
        domains[domain] = (domains[domain] || 0) + 1;
      });
    });
    return Object.values(domains).filter(count => count > 1).length;
  }

  countSharedDevices(cluster) {
    const devices = {};
    cluster.forEach(vendorId => {
      const vendor = this.vendors.find(v => v.vendorId === vendorId);
      vendor.deviceFingerprints.forEach(device => {
        devices[device.fingerprint] = (devices[device.fingerprint] || 0) + 1;
      });
    });
    return Object.values(devices).filter(count => count > 1).length;
  }

  // ========================================================================
  // SIGNAL DATA GENERATION & EVALUATION
  // ========================================================================

  generateSignalData() {
    const signals = {};

    // Email clustering signal
    signals.emailClustering = {
      name: "Email clustering",
      description: "Similarity analysis of email patterns across vendors",
      coverage: 0.95,
      precision: 0.89,
      lift: 0.18,
      status: "operational",
      data: this.analyzeEmailClustering()
    };

    // IP geolocation signal
    signals.ipGeolocation = {
      name: "IP geolocation",
      description: "Geographic distribution and VPN detection",
      coverage: 0.65,
      precision: 0.62,
      lift: 0.04,
      status: "experimental",
      data: this.analyzeIPGeolocation()
    };

    // Device fingerprinting signal
    signals.deviceFingerprint = {
      name: "Device fingerprint",
      description: "Hardware and browser uniqueness analysis",
      coverage: 0.87,
      precision: 0.76,
      lift: 0.12,
      status: "operational",
      data: this.analyzeDeviceFingerprints()
    };

    // Behavioral velocity signal
    signals.behavioralVelocity = {
      name: "Behavioral velocity",
      description: "Account activity speed and patterns",
      coverage: 0.92,
      precision: 0.81,
      lift: 0.14,
      status: "operational",
      data: this.analyzeBehavioralVelocity()
    };

    // Phone number patterns signal
    signals.phonePatterns = {
      name: "Phone number patterns",
      description: "Phone number reuse and carrier analysis",
      coverage: 0.58,
      precision: 0.44,
      lift: -0.02,
      status: "deprecated",
      data: { clusters: 0, riskCount: 0 }
    };

    return signals;
  }

  analyzeEmailClustering() {
    const emailDomains = {};
    this.vendors.forEach(v => {
      v.emails.forEach(email => {
        const domain = email.split("@")[1];
        emailDomains[domain] = (emailDomains[domain] || 0) + 1;
      });
    });

    const clusters = Object.values(emailDomains).filter(count => count > 1).length;
    return { clusters, avgSimilarity: 0.85, riskCount: clusters };
  }

  analyzeIPGeolocation() {
    let vpnCount = 0;
    this.vendors.forEach(v => {
      v.ipAddresses.forEach(ip => {
        if (ip.includes("vpn")) vpnCount++;
      });
    });
    return { vpnDetected: vpnCount, suspiciousLocations: 3, riskCount: vpnCount };
  }

  analyzeDeviceFingerprints() {
    const devices = {};
    this.vendors.forEach(v => {
      v.deviceFingerprints.forEach(d => {
        devices[d.fingerprint] = (devices[d.fingerprint] || 0) + 1;
      });
    });
    const sharedDevices = Object.values(devices).filter(count => count > 1).length;
    return { totalUnique: Object.keys(devices).length, shared: sharedDevices, riskCount: sharedDevices };
  }

  analyzeBehavioralVelocity() {
    let highVelocity = 0;
    this.vendors.forEach(v => {
      if (v.metadata.transactionVolume > 5000) highVelocity++;
    });
    return { highVelocityAccounts: highVelocity, suspiciousPatterns: 8, riskCount: highVelocity };
  }

  // ========================================================================
  // RISK MATRIX CONSTRUCTION
  // ========================================================================

  buildRiskMatrix() {
    const matrix = {
      vendors: [],
      summary: { critical: 0, high: 0, medium: 0, low: 0 }
    };

    this.vendors.forEach((vendor, idx) => {
      // Calculate impact (0-100)
      const impactFactors = [
        vendor.metadata.transactionVolume / 10000 * 30,
        (vendor.metadata.accountAge / 365) * 20,
        vendor.metadata.verticals.length * 15,
        (this.getAbuseSignalCount(vendor.vendorId) / 10) * 35
      ];
      const impact = Math.min(100, Math.round(impactFactors.reduce((a, b) => a + b, 0)));

      // Calculate likelihood (0-100)
      const likelihoodFactors = [
        this.calculateIdentityEntropy(vendor) * 40,
        (this.getAbuseSignalCount(vendor.vendorId) / 10) * 60
      ];
      const likelihood = Math.min(100, Math.round(likelihoodFactors.reduce((a, b) => a + b, 0)));

      // Determine risk level
      let riskLevel = "low";
      if (impact >= 70 && likelihood >= 70) riskLevel = "critical";
      else if (impact >= 60 || likelihood >= 60) riskLevel = "high";
      else if (impact >= 40 || likelihood >= 40) riskLevel = "medium";

      const vendorRisk = {
        vendorId: vendor.vendorId,
        name: vendor.name,
        impact,
        likelihood,
        riskLevel,
        score: Math.round((impact + likelihood) / 2),
        identityEntropy: this.calculateIdentityEntropy(vendor),
        abuseSignals: this.getAbuseSignalCount(vendor.vendorId),
        clusters: this.getVendorClusters(vendor.vendorId)
      };

      matrix.vendors.push(vendorRisk);
      matrix.summary[riskLevel]++;
    });

    return matrix;
  }

  calculateIdentityEntropy(vendor) {
    const uniqueEmails = vendor.emails.length;
    const uniqueIPs = vendor.ipAddresses.length;
    const uniqueDevices = vendor.deviceFingerprints.length;
    
    const totalAttributes = uniqueEmails + uniqueIPs + uniqueDevices;
    const entropy = (uniqueEmails / totalAttributes) * 0.3 +
                    (uniqueIPs / totalAttributes) * 0.3 +
                    (uniqueDevices / totalAttributes) * 0.4;
    
    return Math.round(entropy * 100) / 100;
  }

  getAbuseSignalCount(vendorId) {
    let count = 0;
    
    // Check email domain sharing
    const vendor = this.vendors.find(v => v.vendorId === vendorId);
    vendor.emails.forEach(email => {
      const domain = email.split("@")[1];
      const sharedCount = this.vendors.filter(v => 
        v.vendorId !== vendorId && v.emails.some(e => e.endsWith(domain))
      ).length;
      if (sharedCount > 0) count++;
    });

    // Check IP sharing
    vendor.ipAddresses.forEach(ip => {
      const sharedCount = this.vendors.filter(v => 
        v.vendorId !== vendorId && v.ipAddresses.includes(ip)
      ).length;
      if (sharedCount > 0) count += 2;
    });

    // Check device sharing
    vendor.deviceFingerprints.forEach(device => {
      const sharedCount = this.vendors.filter(v => 
        v.vendorId !== vendorId && v.deviceFingerprints.some(d => d.fingerprint === device.fingerprint)
      ).length;
      if (sharedCount > 0) count++;
    });

    // Add VPN usage as signal
    const vpnCount = vendor.ipAddresses.filter(ip => ip.includes("vpn")).length;
    count += vpnCount * 2;

    return count;
  }

  getVendorClusters(vendorId) {
    return this.clusters.filter(c => c.members.includes(vendorId)).map(c => c.clusterId);
  }

  // ========================================================================
  // SIGNAL EVALUATION & LIFT ANALYSIS
  // ========================================================================

  evaluateSignalLift() {
    const baselineDetectionRate = 0.65;
    
    const evaluation = {
      signals: [],
      operationalization: {}
    };

    Object.keys(this.signals).forEach(signalKey => {
      const signal = this.signals[signalKey];
      
      evaluation.signals.push({
        name: signal.name,
        coverage: signal.coverage,
        precision: signal.precision,
        lift: signal.lift,
        status: signal.status,
        interpretation: this.interpretLift(signal.lift),
        recommendation: this.recommendAction(signal)
      });

      // Calculate lift as improvement
      const liftImprovement = baselineDetectionRate * (1 + signal.lift);
      evaluation.operationalization[signalKey] = {
        isOperational: signal.status === "operational",
        baselineDetection: baselineDetectionRate,
        withSignal: liftImprovement,
        improvement: Math.round((liftImprovement - baselineDetectionRate) * 100) / 100,
        shouldIntegrate: signal.lift > 0 && signal.coverage > 0.7
      };
    });

    return evaluation;
  }

  interpretLift(lift) {
    if (lift > 0.15) return "Excellent lift, strong detection improvement";
    if (lift > 0.10) return "Good lift, notable detection benefit";
    if (lift > 0.05) return "Moderate lift, some detection benefit";
    if (lift >= 0) return "Minimal lift, consider deprioritizing";
    return "Negative lift, signal is unreliable";
  }

  recommendAction(signal) {
    if (signal.status === "deprecated") {
      return "DEPRECATE: Remove from production pipeline";
    }
    if (signal.lift < 0) {
      return "DEPRECATE: Negative lift indicates unreliability";
    }
    if (signal.lift > 0.12 && signal.coverage > 0.85) {
      return "INTEGRATE: High-confidence signal, add to primary scoring";
    }
    if (signal.lift > 0.08 && signal.coverage > 0.75) {
      return "MAINTAIN: Valuable signal, keep in secondary scoring";
    }
    if (signal.status === "experimental") {
      return "MONITOR: Continue testing, evaluate for full integration";
    }
    return "REVIEW: Assess coverage and precision for optimization";
  }

  // ========================================================================
  // COMPREHENSIVE REPORTING
  // ========================================================================

  generateReport() {
    return {
      timestamp: new Date().toISOString(),
      vendorCount: this.vendors.length,
      identityGraph: {
        nodeCount: this.identityGraph.nodes.length,
        edgeCount: this.identityGraph.edges.length,
        crossVendorLinks: this.identityGraph.edges.filter(e => e.type.startsWith("shared")).length
      },
      clusters: {
        count: this.clusters.length,
        totalInvolvedVendors: [...new Set(this.clusters.flatMap(c => c.members))].length,
        details: this.clusters.map(c => ({
          id: c.clusterId,
          size: c.size,
          density: c.density,
          risk: c.riskLevel,
          members: c.vendorNames
        }))
      },
      riskMatrix: {
        summary: this.riskMatrix.summary,
        vendors: this.riskMatrix.vendors.sort((a, b) => b.score - a.score).slice(0, 10)
      },
      signals: this.evaluateSignalLift(),
      keyFindings: this.generateKeyFindings()
    };
  }

  generateKeyFindings() {
    const criticalCount = this.riskMatrix.summary.critical;
    const totalClusters = this.clusters.length;
    const avgEntropy = this.vendors.reduce((sum, v) => sum + this.calculateIdentityEntropy(v), 0) / this.vendors.length;

    return [
      `Identified ${criticalCount} vendors with critical risk scores requiring immediate investigation`,
      `Detected ${totalClusters} coordinated abuse clusters spanning ${[...new Set(this.clusters.flatMap(c => c.members))].length} vendors`,
      `Average identity entropy across vendors: ${(avgEntropy * 100).toFixed(1)}% - indicates ${avgEntropy > 0.75 ? "high" : "moderate"} account linkage activity`,
      `Email clustering is the strongest signal (${(this.signals.emailClustering.lift * 100).toFixed(0)}% lift) with ${this.signals.emailClustering.data.clusters} shared domains detected`,
      `${this.signals.ipGeolocation.data.vpnDetected} VPN IP addresses detected across vendors - suggests bot network activity`,
      `Device fingerprint overlap in ${this.signals.deviceFingerprint.data.shared} vendor pairs - indicates credential sharing or account takeover patterns`
    ];
  }
}

// ============================================================================
// EXPORT & EXECUTION
// ============================================================================

// Create agent instance and generate report
const agent = new VendorRiskAgent();
const report = agent.generateReport();

console.log("=".repeat(80));
console.log("VENDOR RISK SCORING AGENT - COMPREHENSIVE REPORT");
console.log("=".repeat(80));
console.log(JSON.stringify(report, null, 2));

// Export for use in applications
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VendorRiskAgent, report };
}
