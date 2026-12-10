# Integrations package

External providers will implement a common interface with explicit permission scopes and connection
status. Environment variable names are configuration placeholders, not evidence that a provider is
connected. Each adapter must report connection and operation failures explicitly; workflows must
not be represented as successful until a real provider confirms the action.

Live providers must not be represented as successful until the external API confirms the result.
