module Types
  class FileType < Types::BaseObject
    field :filename, String, null: false
    field :url, String, null: false
    field :content_type, String, null: true
    field :byte_size, Integer, null: false
  end
end
