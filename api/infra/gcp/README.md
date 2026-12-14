# GCP Terraform deployment

This Terraform configuration provisions a comparable GCP deployment:

- Cloud Run for the .NET API
- Cloud SQL for PostgreSQL with private IP only
- A custom VPC and private services access
- Direct VPC egress from Cloud Run
- Secret Manager for the application connection string
- Artifact Registry for the container image

## Prerequisites

Authenticate Terraform with Application Default Credentials:

```bash
gcloud auth application-default login
gcloud auth application-default set-quota-project YOUR_PROJECT_ID
```

The deploying identity needs permission to enable services, create networking,
Cloud SQL, Cloud Run, Artifact Registry, Secret Manager, and IAM resources.

## Deploy

Build and push the API image before applying Terraform:

```bash
gcloud auth configure-docker us-central1-docker.pkg.dev
gcloud builds submit api \
  --tag us-central1-docker.pkg.dev/YOUR_PROJECT_ID/pulse-api-containers/pulse-api:latest
```

Then initialize and apply:

```bash
cd api/infra/gcp
cp terraform.tfvars.example terraform.tfvars
# Set project_id, container_image, and db_password in terraform.tfvars.
terraform init
terraform plan
terraform apply
```

The API currently runs database migrations only in the Development
environment. Apply the existing EF Core migrations through a controlled
deployment process before using the production service.

`terraform.tfvars` contains a database password and must not be committed.
