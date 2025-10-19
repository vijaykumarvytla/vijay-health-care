class HealthcarePlatformSchema < GraphQL::Schema
  mutation(Types::MutationType)
  query(Types::QueryType)

  # Return a string UUID for `object`
  def self.id_from_object(object, type_definition, query_ctx)
    object.to_gid_param
  end

  # Given a string UUID, find the object
  def self.object_from_id(global_id, query_ctx)
    GlobalID.find(global_id)
  rescue ActiveRecord::RecordNotFound
    nil
  end
end
