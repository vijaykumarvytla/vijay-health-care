Rails.application.routes.draw do
  # GraphQL endpoint
  post "/graphql", to: "graphql#execute"

  # GraphiQL interface (development only)
  if Rails.env.development?
    mount GraphiQL::Rails::Engine, at: "/graphiql", graphql_path: "/graphql"
  end

  # API routes
  namespace :api do
    namespace :v1 do
      # JWT Authentication
      namespace :auth do
        post 'login', to: 'authentication#login'
        post 'refresh', to: 'authentication#refresh'
        get 'me', to: 'authentication#me'
      end

      # Resources
      resources :patients
      resources :appointments
      resources :medical_records do
        member do
          post :attach_document
          patch :update_vitals
        end
      end
      resources :prescriptions do
        member do
          post :dispense
        end
      end
      resources :lab_tests do
        member do
          post :upload_results
          post :complete
        end
      end
      resources :users, only: [:index, :show, :create, :update, :destroy]
    end
  end

  # Health check
  get '/health', to: proc { [200, {}, ['OK']] }

  root to: proc { [200, {}, ['Healthcare Platform API']] }
end
