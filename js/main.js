const createElemWithText = (elementName = "p", textContent = "", className) => {
  let element = document.createElement(elementName)
  element.textContent = textContent
  if (className) {
    element.className = className
  }
  return element
}

const createSelectOptions = (usersList) => {
  if (!usersList) { return undefined }
  var result = []
  usersList.forEach((user) => {
    if (user.id && user.name) {
      let optionsElement = document.createElement("option")
      optionsElement.value = user.id
      optionsElement.textContent = user.name
      result.push(optionsElement)
    }
  })
  return result
}

const toggleCommentSection = (postId) => {
  if (!postId) { return undefined }
  const commentSectionElement = document.querySelector(`section[data-post-id="${postId}"]`)
  if (!commentSectionElement) { return null }
  commentSectionElement.classList.toggle("hide")
  return commentSectionElement
}

const toggleCommentButton = (postId) => {
  if (!postId) { return undefined }
  const commentButtonElement = document.querySelector(`button[data-post-id="${postId}"]`)
  if (!commentButtonElement) { return null }
  commentButtonElement.textContent = commentButtonElement.textContent === "Show Comments" ? "Hide Comments" : "Show Comments"
  return commentButtonElement
}

const deleteChildElements = (parentElement) => {
  if (!parentElement || !(parentElement instanceof HTMLElement)) { return undefined }
  var lastElementChild = parentElement.lastElementChild
  while(lastElementChild) {
    parentElement.removeChild(lastElementChild)
    lastElementChild = parentElement.lastElementChild
  }
  return parentElement
}

const buttonClickHandler = (event) => {
  toggleComments(event, event.currentTarget.dataset.postId)
}

const addButtonListeners = () => {
  var buttons = document.querySelectorAll("main button")
  if(buttons.length > 0) {
    buttons.forEach((button) => {
      if (button.dataset.postId) {
        button.addEventListener("click", buttonClickHandler)
      }
    })
  }
  return buttons
}

const removeButtonListeners = () => {
  var buttons = document.querySelectorAll("main button")
  if(buttons.length > 0) {
    buttons.forEach((button) => {
      if (button.dataset.postId) {
        button.removeEventListener("click", buttonClickHandler)
      }
    })
  }
  return buttons
}

const createComments = (comments) => {
  if (!comments || comments.length === 0) { return undefined }
  let fragment = document.createDocumentFragment()
  comments.forEach((comment) => {
    const articleElement = document.createElement("article")
    const headerElement = createElemWithText("h3", comment.name)
    const bodyParagraphElement = createElemWithText("p", comment.body)
    const fromParagraphElement = createElemWithText("p", `From: ${comment.email}`)
    articleElement.append(headerElement)
    articleElement.append(bodyParagraphElement)
    articleElement.append(fromParagraphElement)
    fragment.append(articleElement)
  })
  return fragment
}

const populateSelectMenu = (users) => {
  if (!users || users.length === 0) { return undefined }
  const menuElement = document.getElementById("selectMenu")
  let optionsElements = createSelectOptions(users)
  optionsElements
  optionsElements.forEach((element) => {
    menuElement.append(element)
  })
  return menuElement
}

const createJsonFetch = (endpoint) => {
  return async (id) => {
    if (endpoint.includes(":id") && !id) { return undefined }
    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/${endpoint.replace(":id", id)}`)
      const json = await response.json()
      return json
    } catch(error) {
      throw error
    }
  }
}

const getUsers = createJsonFetch("/users")
const getUserPosts = createJsonFetch("/users/:id/posts")
const getUser = createJsonFetch("/users/:id")
const getPostComments = createJsonFetch("/posts/:id/comments")

const displayComments = async (postId) => {
  if (!postId) { return undefined }
  let sectionElement = document.createElement("section")
  sectionElement.dataset.postId = postId
  sectionElement.classList.add("comments")
  sectionElement.classList.add("hide")
  let comments = await getPostComments(postId)
  let fragment = createComments(comments)
  sectionElement.append(fragment)
  return sectionElement
}

const createPosts = async (posts) => {
  if (!posts) { return undefined }
  let fragment = document.createDocumentFragment()
  for (const post of posts) {
    const author = await getUser(post.userId)
    const section = await displayComments(post.id)
    const articleElement = document.createElement("article")
    const titleHeaderElement = createElemWithText("h2", post.title)
    const bodyParagraphElement = createElemWithText("p", post.body)
    const idParagraphElement = createElemWithText("p", `Post ID: ${post.id}`)
    const authorParagraphElement = createElemWithText("p", `Author: ${author.name} with ${author.company.name}`)
    const phraseParagraphElement = createElemWithText("p", author.company.catchPhrase)
    const button = createElemWithText("button", "Show Comments")
    button.dataset.postId = post.id
    articleElement.append(titleHeaderElement)
    articleElement.append(bodyParagraphElement)
    articleElement.append(idParagraphElement)
    articleElement.append(authorParagraphElement)
    articleElement.append(phraseParagraphElement)
    articleElement.append(button)
    articleElement.append(section)
    fragment.append(articleElement)
  }
  return fragment
}

const displayPosts = async (posts) => {
  const mainElement = document.querySelector("main")
  const contentElements = posts ? await createPosts(posts) : document.querySelector(".default-text")
  mainElement.append(contentElements)
  return contentElements
}

const toggleComments = (event, postId) => {
  if (!event && !postId) { return undefined }
  event.target.listener = true
  let section = toggleCommentSection(postId)
  let button = toggleCommentButton(postId)
  return [section, button]
}

const refreshPosts = async (posts) => {
  if (!posts) { return undefined }
  const removeButtons = removeButtonListeners()
  let mainElement = document.querySelector("main")
  mainElement = deleteChildElements(mainElement)
  let postsFragment = await displayPosts(posts)
  let addButtons = addButtonListeners()
  return [removeButtons, mainElement, postsFragment, addButtons]
}

const toggleSelectMenu = (state) => {
  const selectMenu = document.getElementById("selectMenu")
  if (selectMenu) {
    selectMenu.disabled = state
  }
}

const selectMenuChangeEventHandler = async (event) => {
  if (!event) { return undefined }
  const target = event.target
  const userId = Number(target?.value) || 1
  toggleSelectMenu(true)
  const posts = await getUserPosts(userId)
  const refreshPostArray = await refreshPosts(posts)
  toggleSelectMenu(false)
  return [userId, posts, refreshPostArray]
}

const initPage = async () => {
  const users = await getUsers()
  const select = populateSelectMenu(users)
  return [users, select]
}

const initApp = async () => {
  initPage()
  const selectMenu = document.getElementById("selectMenu")
  selectMenu.addEventListener("change", selectMenuChangeEventHandler)
}

document.addEventListener("DOMContentLoaded", initApp);
