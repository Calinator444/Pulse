targetScope = 'subscription'

@description('Name of the resource group for the API resources.')
param resourceGroupName string

@description('Azure region for the API resources.')
param location string = 'eastus'

@description('A strong alphanumeric password for the PostgreSQL administrator.')
@secure()
param postgresAdminPassword string

resource resourceGroup 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: resourceGroupName
  location: location
}

module resources './resources.bicep' = {
  name: 'pulse-api-resources'
  scope: resourceGroup
  params: {
    location: location
    postgresAdminPassword: postgresAdminPassword
  }
}

output webAppName string = resources.outputs.webAppName
