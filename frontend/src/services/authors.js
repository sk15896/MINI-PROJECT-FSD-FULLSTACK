import API from "./api"

export async function getAuthors() {
  const response = await API.get("/authors")
  return response.data
}

export async function getAuthorProfile({ authorId, authorEmail }) {
  if (authorId) {
    const response = await API.get(`/authors/${authorId}`)
    return response.data
  }

  if (authorEmail) {
    const response = await API.get(`/authors/email/${encodeURIComponent(authorEmail)}`)
    return response.data
  }

  throw new Error("Author id or email is required")
}

export async function getMyProfile() {
  const response = await API.get("/auth/profile")
  return response.data.user
}

export async function updateMyProfile(profile) {
  const response = await API.patch("/auth/profile", profile)
  return response.data.user
}

export async function followAuthor(authorId) {
  const response = await API.post(`/authors/${authorId}/follow`)
  return response.data
}

export async function unfollowAuthor(authorId) {
  const response = await API.delete(`/authors/${authorId}/follow`)
  return response.data
}
