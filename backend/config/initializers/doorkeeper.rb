Doorkeeper.configure do
  # OAuth2 Resource Owner Password Credentials Grant Flow
  resource_owner_from_credentials do |_routes|
    user = User.find_by(email: params[:username])
    if user&.valid_password?(params[:password])
      user
    end
  end

  # OAuth2 Resource Owner
  resource_owner_authenticator do
    current_user || warden.authenticate!(scope: :user)
  end

  # Access token expiration time (default 2 hours)
  access_token_expires_in 2.hours

  # Refresh token enabled
  use_refresh_token

  # Grant flows
  grant_flows %w[password]

  # Skip authorization for trusted applications
  skip_authorization do
    true
  end

  # WWW-Realm
  realm 'Healthcare Platform API'
end
