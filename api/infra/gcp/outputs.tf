output "cloud_run_url" {
  description = "URL of the deployed Cloud Run service."
  value       = google_cloud_run_v2_service.api.uri
}

output "artifact_registry_repository" {
  description = "Docker repository for the API image."
  value       = google_artifact_registry_repository.containers.name
}

output "cloud_sql_private_ip" {
  description = "Private IP address of the Cloud SQL instance."
  value       = google_sql_database_instance.postgres.private_ip_address
}
