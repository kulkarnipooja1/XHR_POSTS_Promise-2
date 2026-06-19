
const cl = console.log
const spinner = document.getElementById('spinner')

const BASE_URL = `https://jsonplaceholder.typicode.com`
const POST_URL = `${BASE_URL}/posts`

const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const bodyControl = document.getElementById('body')
const userIdControl = document.getElementById('userId')

const addPostBtn = document.getElementById('addPostBtn')
const updatePostBtn = document.getElementById('updatePostBtn')


function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}


function createPostCards(arr) {

    const postContainer = document.getElementById('postContainer')

    let result = ''
    arr.forEach(post => {
        result += `
        <div class="col-md-6 mb-3" id="${post.id}">
            <div class="card h-100">
                <div class="card-header">
                    <h3>${post.title}</h3>
                </div>

                <div class="card-body">
                    <p>${post.body}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>
                </div>
            </div>
        </div>`
    })
    postContainer.innerHTML = result
}


// ================= GET =================

function fetchPosts() {
    spinner.classList.remove('d-none')

    let getPromise = new Promise((resolve, reject) => {
        let xhr = new XMLHttpRequest()
        xhr.open('GET', POST_URL)
        xhr.send()
        xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status <= 299) {
                resolve(xhr.response)
            } else {
                reject(xhr.response)
            }
        }

        xhr.onerror = function () {
            reject('Network Error')
        }
    })

    getPromise
        .then(res => {
            let data = JSON.parse(res)
            createPostCards(data.reverse())
        })
        .catch(err => {
            snackbar('Something went wrong', 'error')
           // cl(err)
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}

fetchPosts()


// ================= POST =================

function onPostSubmit(eve) {
    eve.preventDefault()

    let POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    }
    spinner.classList.remove('d-none')

    let postPromise = new Promise((resolve, reject) =>{

        let xhr = new XMLHttpRequest()
        xhr.open('POST', POST_URL)
        xhr.setRequestHeader('Content-type','application/json')
        xhr.send(JSON.stringify(POST_OBJ))
        xhr.onload = function(){

            if (xhr.status >= 200 && xhr.status <= 299){
                resolve(xhr.response)
            } else {
                reject(xhr.response)
            }
        }

        xhr.onerror = function(){
            reject('Network Error')
        }
    })

    postPromise
        .then(res => {

            let response = JSON.parse(res)
            postForm.reset()
            snackbar('Post Added Successfully !!!','success')

            let col = document.createElement('div')
            col.className = 'col-md-6 mb-3'
            col.id = response.id

            col.innerHTML = `
            <div class="card h-100">
                <div class="card-header">
                    <h3>${POST_OBJ.title}</h3>
                </div>

                <div class="card-body">
                    <p>${POST_OBJ.body}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>
                </div>
            </div>`

            postContainer.prepend(col)
        })
        .catch(err => {
            snackbar('Something went wrong', 'error')
           // cl(err)
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}


// ================= EDIT =================

function onEdit(ele) {

    let EDIT_ID = ele.closest('.col-md-6').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`

    spinner.classList.remove('d-none')

    let editPromise = new Promise((resolve, reject) => {

        let xhr = new XMLHttpRequest()
        xhr.open('GET', EDIT_URL)
        xhr.send()
        xhr.onload = function () {

            if (xhr.status >= 200 && xhr.status <= 299) {
                resolve(xhr.response)
            } else {
                reject(xhr.response)
            }
        }

        xhr.onerror = function(){
            reject('Network Error')
        }
    })

    editPromise
        .then(res =>{

            let data = JSON.parse(res)

            titleControl.value = data.title
            bodyControl.value = data.body
            userIdControl.value = data.userId

            addPostBtn.classList.add('d-none')
            updatePostBtn.classList.remove('d-none')

            postForm.scrollIntoView({
                behavior: 'smooth'
            })

        })
        .catch(err => {
            snackbar('Something went wrong', 'error')
           // cl(err)
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}


// ================= UPDATE =================

function onPostUpdate() {

    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`

    let UPDATE_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
        id: UPDATE_ID
    }
    spinner.classList.remove('d-none')

    let updatePromise = new Promise((resolve, reject) => {

        let xhr = new XMLHttpRequest()
        xhr.open('PATCH', UPDATE_URL)
        xhr.setRequestHeader('Content-type','application/json')
        xhr.send(JSON.stringify(UPDATE_OBJ))
        xhr.onload = function () {

            if (xhr.status >= 200 && xhr.status <= 299){
                resolve(xhr.response)
            }else{
                reject(xhr.response)
            }
        }

        xhr.onerror = function(){
            reject('Network Error')
        }
    })

    updatePromise
        .then(res => {

            JSON.parse(res)

            let col = document.getElementById(UPDATE_ID)
            let h3 = col.querySelector('.card-header h3')
            h3.innerText = UPDATE_OBJ.title
            let p = col.querySelector('.card-body p')
            p.innerText = UPDATE_OBJ.body
            postForm.reset()

            updatePostBtn.classList.add('d-none')
            addPostBtn.classList.remove('d-none')

            snackbar('Post Updated Successfully !!!','success')

            col.scrollIntoView({
                behavior: 'smooth'
            })

        })
        .catch(err => {
            snackbar('Something went wrong', 'error')
           // cl(err)
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}


// ================= DELETE =================

function onRemove(ele) {

    let REMOVE_ID =
        ele.closest('.col-md-3').id

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this post?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes Remove'
    })
        .then(result => {

            if (result.isConfirmed) {
                spinner.classList.remove('d-none')

                let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`

                let deletePromise = new Promise((resolve, reject) => {

                        let xhr = new XMLHttpRequest()
                        xhr.open('DELETE',REMOVE_URL)
                        xhr.send()
                        xhr.onload = function () {

                            if (xhr.status >= 200 && xhr.status <= 299){
                                resolve(xhr.response)
                            } else {
                                reject(xhr.response)
                            }
                        }

                        xhr.onerror = function (){
                            reject('Network Error')
                        }
                    })

                deletePromise
                    .then(() => {
                        ele.closest('.col-md-6').remove()
                        snackbar('Post Removed Successfully !!!','success')
                    })
                    .catch(err => {
                        snackbar('Something went wrong','error')
                       // cl(err)
                    })
                    .finally(() => {
                        spinner.classList.add('d-none')
                    })
            }
        })
}

postForm.addEventListener('submit',onPostSubmit)
updatePostBtn.addEventListener('click',onPostUpdate)