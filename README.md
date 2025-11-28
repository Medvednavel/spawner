# K8s Container Management UI

A web-based service for managing Kubernetes containers with a user interface and health monitoring capabilities.

## Features

- **Web UI**: Browse and manage Kubernetes resources through an intuitive web interface
- **Container Health Checks**: Check the health status of individual containers and pods
- **Resource Monitoring**: View namespaces, pods, deployments, and services
- **Real-time Updates**: Refresh data on demand or automatically

## Prerequisites

- Node.js (v14 or higher)
- Access to a Kubernetes cluster (with kubectl configured)
- Kubernetes API access permissions

## Installation

1. Clone this repository
2. Install dependencies:

```bash
npm install
```

## Configuration

The service uses the default kubeconfig file (`~/.kube/config`) to connect to the Kubernetes cluster. Make sure your kubectl is properly configured to connect to your target cluster.

## Usage

Start the service:

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

The service will be available at `http://localhost:3000`

## API Endpoints

- `GET /health` - Service health check
- `GET /api/namespaces` - List all namespaces
- `GET /api/namespaces/{namespace}/pods` - List pods in a namespace
- `GET /api/namespaces/{namespace}/pods/{name}` - Get specific pod details
- `GET /api/namespaces/{namespace}/pods/{name}/health` - Check pod health
- `GET /api/namespaces/{namespace}/deployments` - List deployments in a namespace
- `GET /api/namespaces/{namespace}/services` - List services in a namespace

## Web UI

The main interface is available at the root path (`/`) and provides:

- System health status
- Namespace browser
- Pod listing with status information
- Health check functionality
- Interactive controls for managing resources

## Security

The application includes security headers using the `helmet` middleware and CORS support for safe cross-origin requests.

## Development

For development, use:

```bash
npm run dev
```

This will start the server with nodemon for automatic restarts when code changes.

## Testing

Run tests with:

```bash
npm test
```