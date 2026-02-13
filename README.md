# Urumi Store Provisioning Platform

Helm-based Kubernetes multi-store provisioning platform with React dashboard and Node.js orchestrator.

## 🚀 Features

- Provision WooCommerce stores on Kubernetes
- Namespace-per-store isolation
- Helm-based deployments
- MySQL with persistent storage (PVC)
- Ingress-based routing
- Store lifecycle management (create/delete)
- React dashboard UI
- Node.js backend orchestrator

---

## 🏗 Architecture Overview

Dashboard (React) → Backend (Node.js) → Helm → Kubernetes

Each store:
- Dedicated namespace
- WordPress + WooCommerce
- MySQL database
- PVC storage
- Ingress URL

---

## 💻 Local Setup

### Requirements
- Docker Desktop
- Kubernetes enabled
- kubectl
- Helm
- Node.js
- npm

---

### Start Backend

```bash
cd backend
node index.js
