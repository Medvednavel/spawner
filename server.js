const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { KubeConfig, CoreV1Api, AppsV1Api } = require('@kubernetes/client-node');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Serve static files for web UI
app.use(express.static('public'));

// Initialize Kubernetes client
const kc = new KubeConfig();
try {
  kc.loadFromDefault(); // Loads from default kubeconfig location
  console.log('Kubernetes config loaded successfully');
} catch (error) {
  console.error('Failed to load Kubernetes config:', error.message);
  process.exit(1);
}

const k8sApi = kc.makeApiClient(CoreV1Api);
const k8sAppsApi = kc.makeApiClient(AppsV1Api);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'k8s-container-ui-service'
  });
});

// Get all pods in all namespaces
app.get('/api/pods', async (req, res) => {
  try {
    const response = await k8sApi.listPodForAllNamespaces();
    res.json(response.body);
  } catch (error) {
    console.error('Error fetching pods:', error);
    res.status(500).json({ error: 'Failed to fetch pods' });
  }
});

// Get pods in a specific namespace
app.get('/api/namespaces/:namespace/pods', async (req, res) => {
  const { namespace } = req.params;
  try {
    const response = await k8sApi.listNamespacedPod(namespace);
    res.json(response.body);
  } catch (error) {
    console.error(`Error fetching pods in namespace ${namespace}:`, error);
    res.status(500).json({ error: `Failed to fetch pods in namespace ${namespace}` });
  }
});

// Get specific pod details
app.get('/api/namespaces/:namespace/pods/:name', async (req, res) => {
  const { namespace, name } = req.params;
  try {
    const response = await k8sApi.readNamespacedPod(name, namespace);
    res.json(response.body);
  } catch (error) {
    console.error(`Error fetching pod ${name} in namespace ${namespace}:`, error);
    res.status(500).json({ error: `Failed to fetch pod ${name} in namespace ${namespace}` });
  }
});

// Check container health by making a request to its health endpoint
app.get('/api/namespaces/:namespace/pods/:name/health', async (req, res) => {
  const { namespace, name } = req.params;
  try {
    // First get the pod details
    const podResponse = await k8sApi.readNamespacedPod(name, namespace);
    const pod = podResponse.body;
    
    // Check if pod is running
    if (pod.status.phase !== 'Running') {
      return res.status(503).json({ 
        status: 'unhealthy', 
        reason: `Pod is not running, current phase: ${pod.status.phase}` 
      });
    }
    
    // Check container readiness
    const containerStatuses = pod.status.containerStatuses || [];
    const readyContainers = containerStatuses.filter(container => container.ready === true);
    
    if (readyContainers.length === 0) {
      return res.status(503).json({ 
        status: 'unhealthy', 
        reason: 'No containers are ready' 
      });
    }
    
    // If all checks pass
    res.json({ 
      status: 'healthy', 
      readyContainers: readyContainers.length,
      totalContainers: containerStatuses.length,
      podPhase: pod.status.phase
    });
    
  } catch (error) {
    console.error(`Error checking health of pod ${name} in namespace ${namespace}:`, error);
    res.status(500).json({ error: `Failed to check health of pod ${name}` });
  }
});

// Get all namespaces
app.get('/api/namespaces', async (req, res) => {
  try {
    const response = await k8sApi.listNamespace();
    res.json(response.body);
  } catch (error) {
    console.error('Error fetching namespaces:', error);
    res.status(500).json({ error: 'Failed to fetch namespaces' });
  }
});

// Get deployments in a specific namespace
app.get('/api/namespaces/:namespace/deployments', async (req, res) => {
  const { namespace } = req.params;
  try {
    const response = await k8sAppsApi.listNamespacedDeployment(namespace);
    res.json(response.body);
  } catch (error) {
    console.error(`Error fetching deployments in namespace ${namespace}:`, error);
    res.status(500).json({ error: `Failed to fetch deployments in namespace ${namespace}` });
  }
});

// Get services in a specific namespace
app.get('/api/namespaces/:namespace/services', async (req, res) => {
  const { namespace } = req.params;
  try {
    const response = await k8sApi.listNamespacedService(namespace);
    res.json(response.body);
  } catch (error) {
    console.error(`Error fetching services in namespace ${namespace}:`, error);
    res.status(500).json({ error: `Failed to fetch services in namespace ${namespace}` });
  }
});

// Main web UI route
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Start the server
app.listen(PORT, () => {
  console.log(`K8s Container UI Service running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
});