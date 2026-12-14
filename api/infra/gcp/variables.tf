variable "project_id" {
  description = "Google Cloud project ID."
  type        = string
}

variable "region" {
  description = "Region for Cloud Run, Cloud SQL, and the VPC subnet."
  type        = string
  default     = "us-central1"
}

variable "name" {
  description = "Prefix used for GCP resource names."
  type        = string
  default     = "pulse-api"
}

variable "container_image" {
  description = "Container image URI to deploy to Cloud Run."
  type        = string
}

variable "db_password" {
  description = "Password for the PostgreSQL application user."
  type        = string
  sensitive   = true
}

variable "db_tier" {
  description = "Cloud SQL machine tier."
  type        = string
  default     = "db-f1-micro"
}

variable "allow_unauthenticated" {
  description = "Whether the Cloud Run service should accept unauthenticated requests."
  type        = bool
  default     = true
}
