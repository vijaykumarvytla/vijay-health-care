require_relative "boot"

require "rails/all"

Bundler.require(*Rails.groups)

module HealthcarePlatform
  class Application < Rails::Application
    config.load_defaults 7.1

    # API-only mode
    config.api_only = true

    # CORS configuration
    config.middleware.insert_before 0, Rack::Cors do
      allow do
        origins 'localhost:5173', 'localhost:3001', /^https:\/\/.*\.vercel\.app$/
        resource '*',
          headers: :any,
          methods: [:get, :post, :put, :patch, :delete, :options, :head],
          credentials: true
      end
    end

    # Active Storage configuration
    config.active_storage.variant_processor = :mini_magick

    # Time zone
    config.time_zone = 'UTC'
    config.active_record.default_timezone = :utc
  end
end
