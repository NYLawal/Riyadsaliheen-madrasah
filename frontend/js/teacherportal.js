// const baseUrl = "https://result-proc-system.onrender.com/api/v1"
const baseUrl = "http://localhost:5000/api/v1"

const sidebartoggler = document.getElementById("sidebar-toggler")
const toggler = document.getElementById("toggler-icon")

const updateScoresLink = document.getElementById("updatescores-link")
const addScoresForm = document.getElementById("addscores-form")
const updateScoresForm = document.getElementById("updatescores-form")
const reportScoresForm = document.getElementById("reportscores-form")
const viewStudentsLink = document.getElementById("view-students")
const sidebar = document.getElementById("bsbSidebar1")
const viewStudentsForm = document.getElementById("viewstudent-form")
const closeViewStudentBtn = document.getElementById("vstdclose-icon")
const pstdNumber = document.getElementById("student-number")

const logoutLink = document.getElementById("logout")
const admissionNumber = document.getElementById("admNumber")
const schoolSession = document.getElementById("session")
const schoolTerm = document.getElementById("term")
let studentTableBody = document.getElementById("studenttbl-body")

const addClass = document.getElementById("addclass")
const addAdmNo = document.getElementById("addadmno")
const addName = document.getElementById("addname")

const nameOfClass = document.getElementById("classname")
const nameOfProgramme = document.getElementById("progname")
const subjectOffered = document.getElementById("subject")
const otherSubjectOffered = document.getElementById("othersubject")
const subjTestScore = document.getElementById("testscore")
const subjExamScore = document.getElementById("examscore")
const subjTotalScore = document.getElementById("totalscore")
const scoreRemark = document.getElementById("remark")
const teacherComment = document.getElementById("comment")
const updateScoresButton = document.getElementById("updatescores-btn")
const closeStudentUpdateFormButton = document.getElementById("closeupdateform-btn")

const createStudentButton = document.getElementById("createstudent-btn")
const studentNameBar = document.getElementById("student-namebar")
const nameBar = document.getElementById("namebar")

const viewStudentSelect = document.getElementById("viewstudent-select")
const studSearchDiv = document.getElementById("search-students")
const studSearchKey = document.getElementById("stud-searchkey")
const studSearchValue = document.getElementById("stud-searchvalue")
const searchStudentGender = document.getElementById("searchstud-gender")
const searchMe = document.getElementById("searchme")
const searchButton = document.getElementById("search-btn")
const studentStatus = document.getElementById("search-studstatus")

const viewStudentPageRequest = document.getElementById("viewstd-pagerequest")
const viewStudentPageNext = document.getElementById("viewstd-pagenext")
const viewStudentPagePrevious = document.getElementById("viewstd-pageprevious")
const viewStudentPageOne = document.getElementById("viewstd-page1")

let studentpage = [];
let lastpage = [];
let studentNamesStore;
let classSubjectsReturned = [];
let teacherDetails = {
    teacherClass: "",
    teacherProgramme: ""
}

const token = localStorage.getItem('access_token')
const getAuthToken = () => localStorage.getItem('access_token');

axios.interceptors.request.use(
    (config) => {
        const currentToken = getAuthToken();

        if (currentToken) {
            config.headers.Authorization = `Bearer ${currentToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

const checkUserAuthentication = async () => {
    const currentToken = getAuthToken();

    if (!currentToken) {
        window.location.href = "http://127.0.0.1:5500/RiyadNew/frontend/login.html";
        return false;
    }

    try {
        await axios.get(`${baseUrl}/user/checkStatus`);
        return true;
    } catch (error) {
        console.log(error);

        if (
            error.response &&
            (
                error.response.status === 401 ||
                error.response.status === 403 ||
                error.response.data.message === "Error: unauthorised access! Log in to resume your tasks"
            )
        ) {
            localStorage.removeItem("access_token");
            window.location.href = "http://127.0.0.1:5500/RiyadNew/frontend/login.html";
        } else {
            Swal.fire({
                icon: "error",
                title: "Authentication Check Failed",
                text: "Unable to verify your login. Please try again."
            });
        }

        return false;
    }
};

//display sidebar
toggler.addEventListener("click", (e) => {
    sidebar.style.display = "block"
});

// get teacher's class
const getTeacherClass = () => {
    let errorMsg;
    axios
        .get(`${baseUrl}/staff/getClass`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)
            teacherDetails.teacherClass = response.data.teacher.teacherClass
            teacherDetails.teacherProgramme = response.data.teacher.teacherProgramme

            nameOfClass.value = response.data.teacher.teacherClass
            addClass.value = response.data.teacher.teacherClass
            classnameForReportSelect.value = response.data.teacher.teacherClass
            programmeForReportSelect.value = response.data.teacher.teacherProgramme
            classnameForgeneratePosition.value = response.data.teacher.teacherClass
            programmeForgeneratePosition.value = response.data.teacher.teacherProgramme
            classnameForAttendanceSelect.value = response.data.teacher.teacherClass
            programmeForAttendanceSelect.value = response.data.teacher.teacherProgramme
            takeAssessmentStdClass.value = response.data.teacher.teacherClass
            takeAssessmentStdProgramme.value = response.data.teacher.teacherProgramme
            setAssessmentStdClass.value = response.data.teacher.teacherClass
            setAssessmentStdProgramme.value = response.data.teacher.teacherProgramme
            delAssessmentStdClass.value = response.data.teacher.teacherClass
            delAssessmentStdProgramme.value = response.data.teacher.teacherProgramme
            nameOfClass.setAttribute("disabled", true)
            addClass.setAttribute("disabled", true)
            classnameForReportSelect.setAttribute("disabled", true)
            programmeForReportSelect.setAttribute("disabled", true)
            classnameForgeneratePosition.setAttribute("disabled", true)
            programmeForgeneratePosition.setAttribute("disabled", true)
            classnameForAttendanceSelect.setAttribute("disabled", true)
            programmeForAttendanceSelect.setAttribute("disabled", true)
            takeAssessmentStdClass.setAttribute("disabled", true)
            takeAssessmentStdProgramme.setAttribute("disabled", true)
            setAssessmentStdClass.setAttribute("disabled", true)
            setAssessmentStdProgramme.setAttribute("disabled", true)
            delAssessmentStdClass.setAttribute("disabled", true)
            delAssessmentStdProgramme.setAttribute("disabled", true)

            const teacherClass = response.data.teacher.teacherClass
            const teacherProgramme = response.data.teacher.teacherProgramme
            console.log(teacherClass, teacherProgramme)
            getClassSubjects(teacherClass, teacherProgramme)

            return
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
                if (error.response.data.message == "Error: unauthorised access! Log in to resume your tasks")
                    // window.location.href = "https://riyadarabicschool.netlify.app/frontend/login.html"
                window.location.href = "http://127.0.0.1:5500/RiyadNew/frontend/login.html"
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });

        });
};

// get class subjects
const getClassSubjects = (teacherClass, teacherProgramme) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/class/getSubjects/?className=${teacherClass}&programme=${teacherProgramme}`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)

            classSubjectsReturned = [...response.data.classExists.subjects];
            console.log("classSubjectsReturned", classSubjectsReturned)
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

document.addEventListener("DOMContentLoaded", async () => {
    const isAuthenticated = await checkUserAuthentication();

    if (isAuthenticated) {
        getTeacherClass();
        displayStudentsByClass(1);
    }
});

// display all students
const displayStudentsByClass = (page) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/student/byClass/${page}`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)
            studentTableBody.innerHTML = "";
            studentNamesStore = [];
            for (let j = 0; j < response.data.students.length; j++) {
                if (response.data.students.length != studentNamesStore.length) {
                    let option = document.createElement("option")
                    option.innerText = response.data.students[j].admNo
                    addAdmNo.appendChild(option)

                    let option2 = document.createElement("option")
                    option2.innerText = response.data.students[j].admNo
                    admissionNumberForReport.appendChild(option2)
                }
                // add student name and admission number to an array
                studentNamesStore[j] = {
                    admission_number: response.data.students[j].admNo,
                    student_name: response.data.students[j].firstName + " " + response.data.students[j].lastName
                }
            }
            addName.value = studentNamesStore[0].student_name;
            pstdNumber.innerText = `${response.data.noOfStudents} registered students found.`
            let serial_no = 0;
            for (let i = 0; i < response.data.students.length; i++) {
                serial_no++;
                let tblrow = document.createElement("tr")
                let tblcol0 = document.createElement("td")
                let tblcol1 = document.createElement("td")
                let tblcol2 = document.createElement("td")
                let tblcol3 = document.createElement("td")
                let tblcol4 = document.createElement("td")
                let tblcol6 = document.createElement("td")
                let tblcol7 = document.createElement("td")
                let tblcol8 = document.createElement("td")
                let tblcol9 = document.createElement("td")
                let tblcol10 = document.createElement("td")
                let tblcol11 = document.createElement("td")

                tblcol0.innerText = serial_no;
                tblcol1.innerText = response.data.students[i].admNo
                tblcol2.innerText = response.data.students[i].firstName
                tblcol3.innerText = response.data.students[i].lastName
                tblcol4.innerText = response.data.students[i].gender
                tblcol6.innerText = response.data.students[i].address
                tblcol7.innerText = response.data.students[i].phoneNumber
                tblcol8.innerText = response.data.students[i].email
                tblcol9.innerText = response.data.students[i].parentEmail
                tblcol10.innerText = response.data.students[i].stateOfOrigin
                tblcol11.innerText = response.data.students[i].maritalStatus

                tblrow.appendChild(tblcol0)
                tblrow.appendChild(tblcol1)
                tblrow.appendChild(tblcol2)
                tblrow.appendChild(tblcol3)
                tblrow.appendChild(tblcol4)
                tblrow.appendChild(tblcol6)
                tblrow.appendChild(tblcol7)
                tblrow.appendChild(tblcol8)
                tblrow.appendChild(tblcol9)
                tblrow.appendChild(tblcol10)
                tblrow.appendChild(tblcol11)
                studentTableBody.appendChild(tblrow)
            }
            studentpage.push(response.data.page)
            lastpage.push(response.data.pgnum)

            // disable next button if end of page is reached
            if (response.data.pgnum === response.data.page) {
                viewStudentPageNext.classList.add("disable")
            }
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// display view students form
viewStudentPageOne.addEventListener("click", (e) => {
    e.preventDefault();
    console.log(pstdNumber.innerText)
    let plength = pstdNumber.innerText.slice(29)
    console.log(plength)
    if (plength != "Page 1") {
        studentTableBody.innerHTML = ""
        displayStudentsByClass(1)
    }
});

// open view student form
viewStudentsLink.addEventListener("click", (e) => {
    e.preventDefault();
    sidebar.style.display = "none"
    viewStudentsForm.style.display = "block"
    displayStudentsByClass(1)
});

// close view student form
closeViewStudentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = "";
    viewStudentsForm.style.display = "none"
});

// display student list all/by search/one
viewStudentSelect.addEventListener("change", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = ""
    pstdNumber.innerHTML = ""
    if (viewStudentSelect.value == "all") {
        studSearchDiv.style.display = "none"
        displayStudentsByClass(1)
    }
    else if (viewStudentSelect.value == "bycriteria") {
        studSearchDiv.style.display = "block";
        studSearchValue.focus()
    }
});

// display students by search key
studSearchKey.addEventListener("change", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = ""
    pstdNumber.innerHTML = ""
    if (studSearchKey.value == "admNo" || studSearchKey.value == "firstName" || studSearchKey.value == "lastName" || studSearchKey.value == "address" || studSearchKey.value == "stateOfOrigin") {
        searchMe.innerHTML = `<input type="text" name="stdsearchvalue" placeholder="Input your search term" id="searchstud-value"/>`
        const searchValueBox = document.getElementById("searchstud-value")
        searchValueBox.focus()
    }
    else if (studSearchKey.value == "gender") {
        searchMe.innerHTML =
            `<select id="searchstud-gender">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>`
    }
});

// clear table if search value changes
studSearchValue.addEventListener("change", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = ""
    pstdNumber.innerHTML = ""
})

let searchMeFirst = searchMe.firstChild
searchMeFirst.addEventListener("change", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = ""
    pstdNumber.innerHTML = ""
})

// display students by search key and value
const displayStudents = (key, value, page) => {
    let errorMsg;
    let serial_no = 0;
    axios
        .get(`${baseUrl}/student/${page}/?${key}=${value}`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)
            pstdNumber.innerText = `${response.data.noOfStudents} registered students found.`
            for (let i = 0; i < response.data.students.length; i++) {
                serial_no++;
                let tblrow = document.createElement("tr")
                let tblcol0 = document.createElement("td")
                let tblcol1 = document.createElement("td")
                let tblcol2 = document.createElement("td")
                let tblcol3 = document.createElement("td")
                let tblcol4 = document.createElement("td")
                let tblcol6 = document.createElement("td")
                let tblcol7 = document.createElement("td")
                let tblcol8 = document.createElement("td")
                let tblcol9 = document.createElement("td")
                let tblcol10 = document.createElement("td")
                let tblcol11 = document.createElement("td")
                tblcol0.innerText = serial_no;
                tblcol1.innerText = response.data.students[i].admNo
                tblcol2.innerText = response.data.students[i].firstName
                tblcol3.innerText = response.data.students[i].lastName
                tblcol4.innerText = response.data.students[i].gender
                tblcol6.innerText = response.data.students[i].address
                tblcol7.innerText = response.data.students[i].phoneNumber
                tblcol8.innerText = response.data.students[i].email
                tblcol9.innerText = response.data.students[i].parentEmail
                tblcol10.innerText = response.data.students[i].stateOfOrigin
                tblcol11.innerText = response.data.students[i].maritalStatus
                tblrow.appendChild(tblcol0)
                tblrow.appendChild(tblcol1)
                tblrow.appendChild(tblcol2)
                tblrow.appendChild(tblcol3)
                tblrow.appendChild(tblcol4)
                tblrow.appendChild(tblcol6)
                tblrow.appendChild(tblcol7)
                tblrow.appendChild(tblcol8)
                tblrow.appendChild(tblcol9)
                tblrow.appendChild(tblcol10)
                tblrow.appendChild(tblcol11)
                if (value == "past") {
                    // add status to table heading
                    let tblheadstatus = document.createElement("th");
                    tblheadstatus.innerText = "Status"
                    viewStudentsTableHead.appendChild(tblheadstatus)
                    // add non-student status to table view
                    let tblcol15 = document.createElement("td");
                    tblcol15.innerText = response.data.studentsperpage[i].nonStudentStatus
                    tblrow.appendChild(tblcol15)
                }
                studentTableBody.appendChild(tblrow)
            }
            console.log("response says page is ", response.data.page)
            studentpage.push(response.data.page)
            lastpage.push(response.data.pgnum)
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// submit view student form
searchButton.addEventListener("click", (e) => {
    e.preventDefault();
    studentTableBody.innerHTML = ""
    pstdNumber.innerHTML = ""
    let key = studSearchKey.value;
    let value;
    value = searchMe.firstChild.value || studSearchValue.value

    displayStudents(key, value, 1);
});

// display next students list page
viewStudentPageNext.addEventListener("click", (e) => {
    e.preventDefault();
    let maxpage = lastpage.pop()
    let pageNumber = studentpage.pop()
    if (pageNumber < maxpage) {
        viewStudentPagePrevious.classList.remove("disable")
        studentTableBody.innerHTML = ""
        if (viewStudentSelect.value == "all") {
            displayStudentsByClass(pageNumber + 1)
        }
        else if (viewStudentSelect.value == "bycriteria") {
            const key = studSearchKey.value
            let value;
            if (key === "studentStatus") value = "past"
            else { value = searchMe.firstChild.value || studSearchValue.value }
            displayStudents(key, value, pageNumber + 1);
            console.log(key, value, pageNumber)
        }
    }
    else {
        viewStudentPageNext.classList.add("disable")
        lastpage.push(maxpage)
        studentpage.push(pageNumber)
        Swal.fire({
            icon: "error",
            title: "End of File Reached",
            text: "The page requested does not exist"
        });
    }
});

// display previous students list page
viewStudentPagePrevious.addEventListener("click", (e) => {
    e.preventDefault();
    viewStudentPageNext.classList.remove("disable")
    let pageNumber = studentpage.pop()
    if (pageNumber <= 1) {
        studentpage.push(1)
        viewStudentPagePrevious.classList.add("disable")
        Swal.fire({
            icon: "error",
            title: "Beginning of File Reached",
            text: "The page requested does not exist"
        });
    }
    else {
        studentTableBody.innerHTML = "";

        if (viewStudentSelect.value == "all") {
            displayStudentsByClass(pageNumber - 1)
        }
        else if (viewStudentSelect.value == "bycriteria") {
            const key = studSearchKey.value
            let value;
            if (key === "studentStatus") value = "past"
            else { value = searchMe.firstChild.value || studSearchValue.value }
            displayStudents(key, value, pageNumber - 1);
            console.log(key, value, pageNumber)
        }
    }
});


// display students list by page requested
viewStudentPageRequest.addEventListener("keyup", (e) => {
    e.preventDefault();
    if (e.key === "Enter") {
        let maxpage = lastpage.pop()
        let pageNumber = viewStudentPageRequest.value
        if (pageNumber < 1) {
            Swal.fire({
                icon: "error",
                title: "Beginning of File Reached",
                text: "The page requested does not exist"
            });
        }
        else if (pageNumber > maxpage) {
            Swal.fire({
                icon: "error",
                title: "End of File Reached",
                text: "The page requested does not exist"
            });
        }
        else {
            studentTableBody.innerHTML = "";
            viewStudentPagePrevious.classList.remove("disable")
            viewStudentPageNext.classList.remove("disable")

            if (viewStudentSelect.value == "all") {
                displayStudentsByClass(pageNumber)
            }
            else if (viewStudentSelect.value == "bycriteria") {
                const key = studSearchKey.value
                let value;
                if (key === "studentStatus") value = "past"
                else { value = searchMe.firstChild.value || studSearchValue.value }
                displayStudents(key, value, pageNumber);
                console.log(key, value, pageNumber)
            }
        }
    }
});


// EDIT SCORES ********************************************************************
// ***************************************************************************

updateScoresLink.addEventListener("click", (e) => {
    e.preventDefault();
    // if (updateScoresForm.style.display = "block"){
    //     updateScoresForm.style.display = "none";
    //     sidebar.style.display = "none"
    // }
    updateScoresForm.style.display = "block";
    sidebar.style.display = "none"
});

// on change of subject selection to other, enable the other subject input field
subjectOffered.addEventListener("change", (e) => {
    e.preventDefault();
    //allow subject to be selected from list or inputted if 'other' is chosen from list of subjects
    if (subjectOffered.value == "Other") {
        otherSubjectOffered.removeAttribute("disabled")
        otherSubjectOffered.focus()
    }
    else {
        otherSubjectOffered.value = "";
        otherSubjectOffered.setAttribute("disabled", true)
    }
})

// on click of total field, check for errors in subject and scores input
subjTotalScore.addEventListener("click", (e) => {
    e.preventDefault();
    let subjectSelected = subjectOffered.value
    if (subjectSelected == "Other") subjectSelected = otherSubjectOffered.value

    if (subjectOffered.value == "select one" || (subjectOffered.value == "Other" && otherSubjectOffered.value == "")) {
        Swal.fire({
            icon: "error",
            title: "Invalid Input!",
            text: "Input a valid subject"
        });
    }
    // if subject is not registered for the class, display error
    else if (!classSubjectsReturned.includes(subjectSelected)) {
        Swal.fire({
            icon: "error",
            title: "Sorry",
            text: `${subjectSelected} is not a valid subject for your class`
        });
    }
    else if (+subjTestScore.value > 40 || +subjExamScore.value > 60 || +subjExamScore.value < 0 || +subjTestScore.value < 0) {
        Swal.fire({
            icon: "error",
            title: "Invalid Score!",
            text: "Please check the test or exam score inputted"
        });
    } else {
        subjTotalScore.value = +subjTestScore.value + (+subjExamScore.value);
        //display appropriate remark according to the score
        if (subjTotalScore.value >= 85) {
            scoreRemark.value = "ممتاز"
        }
        else if (subjTotalScore.value >= 75 && subjTotalScore.value < 85) {
            scoreRemark.value = "جيد جدا"
        }
        else if (subjTotalScore.value >= 65 && subjTotalScore.value < 75) {
            scoreRemark.value = "جيد"
        }
        else if (subjTotalScore.value >= 50 && subjTotalScore.value < 65) {
            scoreRemark.value = "ناجح"
        }
        else if (subjTotalScore.value >= 0 && subjTotalScore.value < 50) {
            scoreRemark.value = "راسب"
        }
    }
})


// update student comment
const updateScores = (scoreInfo, admNo) => {
    let errorMsg;
    axios
        .patch(`${baseUrl}/scores/updateScores/?admNo=${admNo}`, scoreInfo,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
            admissionNumber.value = "";
            teacherComment.value = "";
            otherSubjectOffered.value = "";
            subjTestScore.value = "";
            subjExamScore.value = "";
            subjTotalScore.value = "";
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

//click button to update scores
updateScoresButton.addEventListener("click", (e) => {
    e.preventDefault();
    let admNo = admissionNumber.value;
    let sessionName = schoolSession.value;
    let className = nameOfClass.value;
    let termName = schoolTerm.value;

    let subjectName = subjectOffered.value;
    if (otherSubjectOffered.value != "") subjectName = otherSubjectOffered.value;
    let testScore = subjTestScore.value;
    let examScore = subjExamScore.value;
    let totalScore = subjTotalScore.value;
    let remark = scoreRemark.value;
    let comment = teacherComment.value;
    if (admNo == "" || sessionName == "" || className == "" || termName == "" || subjectName == "" || testScore == "" || examScore == "") {
        Swal.fire({
            icon: "error",
            title: "Empty input detected",
            text: "Please fill out all necessary fields"
        });
    }
    else if (testScore < 0 || examScore < 0) {
        Swal.fire({
            icon: "error",
            title: "Invalid input detected",
            text: "Score cannot be less than zero"
        });
    }
    else {
        const formData = {
            sessionName,
            className,
            term: {
                termName,
                subjects: {
                    subjectName,
                    testScore,
                    examScore,
                    totalScore,
                    remark,
                },
                comment,
            },
        }
        updateScores(formData, admNo);
    }
});

// click updatestudent form button 
closeStudentUpdateFormButton.addEventListener("click", (e) => {
    e.preventDefault();
    admissionNumber.value = "";
    teacherComment.value = "";
    otherSubjectOffered.value = "";
    subjTestScore.value = "";
    subjExamScore.value = "";
    subjTotalScore.value = "";
    updateScoresForm.style.display = "none";
});



// REPORT ********************************************************************
// ***************************************************************************

const closeStudentReportFormBtn = document.getElementById("closereportform-btn")
const viewReportLink = document.getElementById("viewreport-link")
const admissionNumberForReport = document.getElementById("admNo-forreport")
const termForReport = document.getElementById("term-forreport")
const sessionForReport = document.getElementById("session-forreport")
const viewReportButton = document.getElementById("viewreport-btn")
const resultBody = document.getElementById("result-body")
const thirdTermResultBody = document.getElementById("thirdterm-resultbody")
const studentCommentReport = document.getElementById("comment-report")
const termGrandTotal = document.getElementById("grandtotal")
const termMarkObtained = document.getElementById("marksobtained")
const termAveragePercent = document.getElementById("avgpercent")
const tableReport = document.getElementById("table-report")
const thirdTermReportTable = document.getElementById("table-report-thirdterm")

// view student scores
const viewScores = (admNo, term, session) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/scores/viewScores/?admNo=${admNo}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: "Successfully returned " + response.data.message + "'s report"
            });
            // thirdTermReportTable.style.display = "none"
            for (let i = 0; i < response.data.report.length; i++) {
                // serial_no++
                // thirdTermReportTable.style.display = "none"
                let tblrow = document.createElement("tr")
                let tblserialno = document.createElement("th")
                let tblsubject = document.createElement("td")
                let tbltestscore = document.createElement("td")
                let tblexamscore = document.createElement("td")
                let tbltotalscore = document.createElement("td")
                let tblremark = document.createElement("td")
                tblserialno.innerText = i + 1
                tblsubject.innerText = response.data.report[i].subjectName
                tbltestscore.innerText = response.data.report[i].testScore
                tblexamscore.innerText = response.data.report[i].examScore
                tbltotalscore.innerText = response.data.report[i].totalScore
                tblremark.innerText = response.data.report[i].remark
                tblrow.appendChild(tblserialno)
                tblrow.appendChild(tblsubject)
                tblrow.appendChild(tbltestscore)
                tblrow.appendChild(tblexamscore)
                tblrow.appendChild(tbltotalscore)
                tblrow.appendChild(tblremark)
                resultBody.appendChild(tblrow)
                if (response.data.termName == 'third') {
                    let ttblrow = document.createElement("tr")
                    let tblserialno = document.createElement("th")
                    let tblsubject = document.createElement("td")
                    let tbltestscore = document.createElement("td")
                    let tblexamscore = document.createElement("td")
                    let tbltotalscore = document.createElement("td")
                    let tblsecondterm = document.createElement("td")
                    let tblfirstterm = document.createElement("td")
                    let tblcumscore = document.createElement("td")
                    let tblcumaverage = document.createElement("td")
                    let tblremark = document.createElement("td")
                    tblserialno.innerText = i + 1
                    tblsubject.innerText = response.data.report[i].subjectName
                    tbltestscore.innerText = response.data.report[i].testScore
                    tblexamscore.innerText = response.data.report[i].examScore
                    tbltotalscore.innerText = response.data.report[i].totalScore || 0
                    tblsecondterm.innerText = response.data.secondTermScore[i]
                    tblfirstterm.innerText = response.data.firstTermScore[i]
                    tblcumscore.innerText = response.data.report[i].cumulativeScore
                    tblcumaverage.innerText = response.data.report[i].cumulativeAverage.toFixed(2)
                    // add remark according to avrage score
                    if (tblcumaverage.innerText >= 85) {
                        tblremark.innerText = "ممتاز"
                    }
                    else if (tblcumaverage.innerText >= 75 && tblcumaverage.innerText < 85) {
                        tblremark.innerText = "جيد جدا"
                    }
                    else if (tblcumaverage.innerText >= 65 && tblcumaverage.innerText < 75) {
                        tblremark.innerText = "جيد"
                    }
                    else if (tblcumaverage.innerText >= 50 && tblcumaverage.innerText < 65) {
                        tblremark.innerText = "ناجح"
                    }
                    else if (tblcumaverage.innerText >= 0 && tblcumaverage.innerText < 50) {
                        tblremark.innerText = "راسب"
                    }

                    ttblrow.appendChild(tblserialno)
                    ttblrow.appendChild(tblsubject)
                    ttblrow.appendChild(tbltestscore)
                    ttblrow.appendChild(tblexamscore)
                    ttblrow.appendChild(tbltotalscore)
                    ttblrow.appendChild(tblsecondterm)
                    ttblrow.appendChild(tblfirstterm)
                    ttblrow.appendChild(tblcumscore)
                    ttblrow.appendChild(tblcumaverage)
                    ttblrow.appendChild(tblremark)
                    thirdTermResultBody.appendChild(ttblrow)
                }

            }
            studentCommentReport.value = response.data.comment
            termGrandTotal.value = response.data.grandTotal
            termMarkObtained.value = response.data.marksObtained.toFixed(2)
            termAveragePercent.value = response.data.avgPercentage.toFixed(2)
            nameBar.innerText = `Displaying ${response.data.termName} term result for ${response.data.message}`
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// view report
viewReportButton.addEventListener("click", (e) => {
    e.preventDefault();
    resultBody.innerHTML = "";
    thirdTermResultBody.innerHTML = "";
    termAveragePercent.value = "";
    termMarkObtained.value = "";
    nameBar.innerText = "";
    studentCommentReport.value = "";
    termGrandTotal.value = ""
    const admNo = admissionNumberForReport.value;
    const term = termForReport.value;
    const session = sessionForReport.value;

    if (admNo == "" || session == "" || term == "") {
        Swal.fire({
            icon: "error",
            title: "Empty input detected",
            text: "Please fill out all required fields"
        });
    }
    else {
        if (term != 'third') {
            tableReport.style.width = "100%"
            tableReport.style.display = "block"
            thirdTermReportTable.style.display = "none"
        }
        else {
            thirdTermReportTable.style.display = "block"
            tableReport.style.display = "none"
        }

        viewScores(admNo, term, session)
    }
});
// change student name if admission number is changed
admissionNumberForReport.addEventListener("change", (e) => {
    e.preventDefault();
    resultBody.innerHTML = "";
    thirdTermResultBody.innerHTML = "";
    termAveragePercent.value = "";
    termMarkObtained.value = "";
    termGrandTotal.value = ""
    nameBar.innerText = "";
    studentCommentReport.value = "";
    for (let i = 0; i < studentNamesStore.length; i++)
        if (studentNamesStore[i].admission_number == admissionNumberForReport.value) {
            nameBar.innerText = studentNamesStore[i].student_name
        }
});
// open report form
viewReportLink.addEventListener("click", (e) => {
    e.preventDefault();
    reportScoresForm.style.display = "block";
    sidebar.style.display = "none";
    thirdTermReportTable.style.display = "none"
});
// close report form
closeStudentReportFormBtn.addEventListener("click", (e) => {
    e.preventDefault();
    reportScoresForm.style.display = "none";
});

// ******************** ADD SCORES **************************************
// **********************************************************************

const addScoresLink = document.getElementById("addscores-link")
const closeAddScoresButton = document.getElementById("closeinputform-btn")

const addTerm = document.getElementById("addterm")
const addSession = document.getElementById("addsession")
const addOtherSubject = document.getElementById("addothersubject")
const addSubjectSelect = document.getElementById("addsubjectselect")
const addResultBody = document.getElementById("addresultbody")
const addTermComment = document.getElementById("addcomment")
const submitScoresButton = document.getElementById("submitscores-btn")
const deleteScoresIcon = document.getElementsByClassName("delsubjecticon")
const scoresTable = document.getElementById("scorestable")


// open add scores form
addScoresLink.addEventListener("click", (e) => {
    e.preventDefault();
    sidebar.style.display = "none"
    addScoresForm.style.display = "block"
});

// close addscores form
closeAddScoresButton.addEventListener("click", (e) => {
    e.preventDefault();
    addTermComment.value = "";
    for (let count = 0; count < addResultBody.childElementCount; count++) {
        let subjectNameTD = addResultBody.children[count].firstElementChild.nextElementSibling;
        let subjectName = subjectNameTD.innerText;
        let testScoreTD = subjectNameTD.nextElementSibling
        testScoreTD.firstElementChild.value = ""
        let examScoreTD = testScoreTD.nextElementSibling
        examScoreTD.firstElementChild.value = ""
        let totalScoreTD = examScoreTD.nextElementSibling
        totalScoreTD.innerText = ""
        let remarkTD = totalScoreTD.nextElementSibling
        remarkTD.innerText = ""
    }
    addScoresForm.style.display = "none";
});


// on change of admission number field, show student's name
addAdmNo.addEventListener("change", (e) => {
    e.preventDefault();
    for (let i = 0; i < studentNamesStore.length; i++)
        if (studentNamesStore[i].admission_number == addAdmNo.value) {
            addName.value = studentNamesStore[i].student_name
        }
})

// on change of subject selection
addSubjectSelect.addEventListener("change", (e) => {
    e.preventDefault();
    //allow subject to be selected from list or inputted if 'other' is chosen from list of subjects
    if (addSubjectSelect.value == "Other") {
        addOtherSubject.removeAttribute("disabled")
        addOtherSubject.focus()
    }
    else {
        addOtherSubject.value = "";
        addOtherSubject.setAttribute("disabled", true)
    }
    let subjectSelected = addSubjectSelect.value
    if (!classSubjectsReturned.includes(subjectSelected) && addSubjectSelect.value != "Other") {
        Swal.fire({
            icon: "error",
            title: "Sorry",
            text: `${subjectSelected} is not a valid subject for your class`
        });
    }
    else {
        let tblrow = document.createElement("tr")
        let tblcol0 = document.createElement("th")
        let tblcol1 = document.createElement("td")
        let tblcol2 = document.createElement("td")
        let tblcol3 = document.createElement("td")
        let tblcol4 = document.createElement("td")
        let tblcol5 = document.createElement("td")
        let tblcol6 = document.createElement("td")
        tblcol0.innerText = addResultBody.children.length + 1
        if (addOtherSubject.value != "" && addSubjectSelect.value == "Other") tblcol1.innerText = addOtherSubject.value;
        tblcol1.innerText = addSubjectSelect.value
        tblcol2.innerHTML = `<input type="number" min="0" max="40" name="addtest" placeholder="" id="addtest"  style="border:none; min-width:25px"/>`
        tblcol3.innerHTML = `<input type="number" min="0" max="60" name="addexam" placeholder="" id="addexam" style="border:none"/>`
        tblcol6.innerHTML = `<i class="fa fa-trash delsubjecticon" id="delsubjecticon"></i>`
        tblrow.appendChild(tblcol0)
        tblrow.appendChild(tblcol1)
        tblrow.appendChild(tblcol2)
        tblrow.appendChild(tblcol3)
        tblrow.appendChild(tblcol4)
        tblrow.appendChild(tblcol5)
        tblrow.appendChild(tblcol6)
        tblrow.classList.add("tablerows")
        addResultBody.appendChild(tblrow)

        let addSubjecttest = tblcol2.firstElementChild.value;
        let addSubjectexam = tblcol3.firstElementChild.value;
        // on click of the total score field
        tblcol4.addEventListener("click", (e) => {
            e.preventDefault();
            if (subjectSelected == "Other") subjectSelected = addOtherSubject.value
            if (addSubjectSelect.value == "select one" || (addSubjectSelect.value == "Other" && addOtherSubject.value == "")) {
                Swal.fire({
                    icon: "error",
                    title: "Invalid Input!",
                    text: "Input a valid subject"
                });
            }
            else if (+tblcol2.firstElementChild.value > 40 || +tblcol3.firstElementChild.value > 60) {
                Swal.fire({
                    icon: "error",
                    title: "Invalid Score!",
                    text: "Please check the test or exam score inputted"
                });
            } else if (+tblcol2.firstElementChild.value < 0 || +tblcol3.firstElementChild.value < 0) {
                Swal.fire({
                    icon: "error",
                    title: "Invalid input detected",
                    text: "Score cannot be less than zero"
                });
            }
            else {
                tblcol4.innerText = +tblcol2.firstElementChild.value + (+tblcol3.firstElementChild.value);
                let addSubjecttotal = +tblcol4.innerText;

                //display appropriate remark according to the score
                if (addSubjecttotal >= 85) {
                    tblcol5.innerText = "ممتاز"
                }
                else if (addSubjecttotal >= 75 && addSubjecttotal < 85) {
                    tblcol5.innerText = "جيد جدا"
                }
                else if (addSubjecttotal >= 65 && addSubjecttotal < 75) {
                    tblcol5.innerText = "جيد"
                }
                else if (addSubjecttotal >= 50 && addSubjecttotal < 65) {
                    tblcol5.innerText = "ناجح"
                }
                else if (addSubjecttotal >= 0 && addSubjecttotal < 50) {
                    tblcol5.innerText = "راسب"
                }
            }
            let addSubjectremark = tblcol5.innerText;
        })
        // check if subject is already entered
        if (addResultBody.children.length > 1) {
            for (let count = 0; count < addResultBody.childElementCount - 1; count++) {
                if (addResultBody.children[count].firstElementChild.nextElementSibling.innerText == addSubjectSelect.value) {
                    Swal.fire({
                        icon: "error",
                        title: "Sorry",
                        text: `${addSubjectSelect.value} is already on the list`
                    });
                    addResultBody.removeChild(tblrow)
                }
            }
        }
    }
})

// if enter key is pressed after inputting other subject
addOtherSubject.addEventListener("keyup", (e) => {
    e.preventDefault();
    if (e.key === "Enter") {
        for (let count = 0; count < addResultBody.childElementCount; count++) {
            if (addResultBody.children[count].firstElementChild.nextElementSibling.innerText == "Other") {
                if (!classSubjectsReturned.includes(addOtherSubject.value)) {
                    Swal.fire({
                        icon: "error",
                        title: "Sorry",
                        text: `${addOtherSubject.value} is not a valid subject for your class. Change the subject or delete the row`
                    });
                }
                else addResultBody.children[count].firstElementChild.nextElementSibling.innerText = addOtherSubject.value
            }
        }
        // check if subject is already entered
        if (addResultBody.children.length > 1) {
            for (let count = 0; count < addResultBody.childElementCount - 1; count++) {
                if (addResultBody.children[count].firstElementChild.nextElementSibling.innerText == addOtherSubject.value) {
                    Swal.fire({
                        icon: "error",
                        title: "Sorry",
                        text: `${addOtherSubject.value} is already on the list`
                    });
                    console.log(addResultBody.lastElementChild)
                    addResultBody.removeChild(addResultBody.lastElementChild)
                }
            }
        }
    }
})


// listen for click on the table, if delete button is clicked, remove the row and adjust the numbering
scoresTable.addEventListener("click", (e) => {
    e.preventDefault();
    if (e.target.classList.contains("fa-trash")) {
        let trparent = e.target.parentElement.parentElement
        trparent.remove()
        // serialno =0
    }
    for (let count = 0; count < addResultBody.childElementCount; count++) {
        addResultBody.children[count].firstElementChild.innerText = count + 1
    }
})

// add student scores
const addScores = ({ ...scoreinfo }, admNo) => {
    let errorMsg;

    axios
        .post(
            `${baseUrl}/scores/addScores/?admNo=${admNo}`,
            scoreinfo,
            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        )
        .then(function (response) {

            console.log(response);

            // ==============================
            // NUMBER OF SUBJECTS NOT SET
            // ==============================
            if (response.data.status === "needs_subject_count") {

                Swal.fire({
                    icon: "warning",
                    title: "Number of Subjects Not Set",
                    text: "Please enter the total number of subjects offered for this class and term.",
                    input: "number",
                    inputAttributes: {
                        min: 1,
                        step: 1
                    },
                    inputPlaceholder: "e.g. 10",
                    showCancelButton: true,
                    confirmButtonText: "Save & Submit",
                    cancelButtonText: "Cancel",
                    inputValidator: (value) => {
                        if (!value || Number(value) < 1) {
                            return "Please enter a valid number of subjects";
                        }

                        if (!Number.isInteger(Number(value))) {
                            return "Please enter a whole number";
                        }
                    }
                }).then((result) => {

                    if (result.isConfirmed) {

                        const numberOfSubjects = Number(result.value);

                        // Send the same score information again,
                        // now including the subject count.
                        const updatedScoreInfo = {
                            ...scoreinfo,
                            numberOfSubjects
                        };

                        addScores(updatedScoreInfo, admNo);
                    }
                });

                return;
            }

            // ==============================
            // NORMAL SUCCESS
            // ==============================
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });

            addTermComment.value = "";

            for (
                let count = 0;
                count < addResultBody.childElementCount;
                count++
            ) {
                let subjectNameTD =
                    addResultBody.children[count]
                        .firstElementChild
                        .nextElementSibling;

                let subjectName = subjectNameTD.innerText;

                let testScoreTD =
                    subjectNameTD.nextElementSibling;

                testScoreTD.firstElementChild.value = "";

                let examScoreTD =
                    testScoreTD.nextElementSibling;

                examScoreTD.firstElementChild.value = "";

                let totalScoreTD =
                    examScoreTD.nextElementSibling;

                totalScoreTD.innerText = "";

                let remarkTD =
                    totalScoreTD.nextElementSibling;

                remarkTD.innerText = "";
            }
        })

        .catch(function (error) {

            if (error.response) {

                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);

                errorMsg = error.response.data.message;

            } else if (error.request) {

                console.log(error.request);

                errorMsg = "Network Error";

            } else {
                console.log("Error", error.message);
                errorMsg = error.message;
            }

            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// listen for click on the submit scores button
submitScoresButton.addEventListener("click", (e) => {
    let scores = [];
    e.preventDefault();

    let admNo = addAdmNo.value;
    let sessionName = addSession.value;
    let className = addClass.value;
    let termName = addTerm.value;
    let comment = addTermComment.value;
    let programme = teacherDetails.teacherProgramme;

    let subjects = [];

    let formdata = {
        programme,
        sessionName,
        className,
        term: {
            termName,
            subjects,
            comment
        }
    };

    if (
        admNo == "" ||
        sessionName == "" ||
        className == "" ||
        termName == "" ||
        comment == ""
    ) {
        Swal.fire({
            icon: "error",
            title: "Empty input detected",
            text: "Please fill out all fields"
        });
    }

    else if (
        addResultBody.childElementCount !=
        classSubjectsReturned.length
    ) {
        Swal.fire({
            icon: "error",
            title: "Something missing",
            text: "Looks like you haven't inputted all subjects' scores for this student"
        });
    }

    else {

        // ==============================
        // COLLECT SUBJECT SCORES
        // ==============================

        for (
            let count = 0;
            count < addResultBody.childElementCount;
            count++
        ) {
            let subjectNameTD =
                addResultBody.children[count]
                    .firstElementChild
                    .nextElementSibling;

            let subjectName = subjectNameTD.innerText;

            let testScoreTD =
                subjectNameTD.nextElementSibling;

            let testScore =
                testScoreTD.firstElementChild.value;

            let examScoreTD =
                testScoreTD.nextElementSibling;

            let examScore =
                examScoreTD.firstElementChild.value;

            let totalScoreTD =
                examScoreTD.nextElementSibling;

            let totalScore =
                totalScoreTD.innerText;

            let remarkTD =
                totalScoreTD.nextElementSibling;

            let remark =
                remarkTD.innerText;

            if (
                testScore == "" ||
                examScore == "" ||
                totalScore == ""
            ) {
                Swal.fire({
                    icon: "error",
                    title: "Empty input detected",
                    text: "Please fill out all fields"
                });

                subjects = [];
                break;
            }

            let subject = {
                subjectName,
                testScore,
                examScore,
                totalScore,
                remark
            };

            subjects.push(subject);
        }

        // ==============================
        // ONLY CONTINUE IF ALL SUBJECTS
        // WERE COLLECTED
        // ==============================
        if (subjects.length === classSubjectsReturned.length) {
            // ==========================================
            // CHECK WHETHER ANY SUBJECT HAS TOTAL = 0
            // ==========================================
            const hasZeroScore = subjects.some(
                subject => Number(subject.totalScore) === 0
            );

            formdata.term.subjects = subjects;

            if (hasZeroScore) {
                Swal.fire({
                    icon: "question",
                    title: "Number of subjects offered",
                    text: "A subject has a total score of 0. How many subjects were offered for this class this term?",
                    input: "number",
                    inputAttributes: {
                        min: 1,
                        step: 1
                    },
                    inputValue: "",
                    showCancelButton: true,
                    confirmButtonText: "Save & Submit",
                    cancelButtonText: "Cancel",
                    inputValidator: (value) => {
                        if (
                            !value ||
                            Number(value) < 1 ||
                            !Number.isInteger(Number(value)) ||
                            Number(value) > classSubjectsReturned.length
                        ) {
                            return `Please enter a valid number of subjects (1-${classSubjectsReturned.length})`;
                        }
                    }
                }).then((result) => {

                    if (result.isConfirmed) {
                        formdata.numberOfSubjects = Number(result.value);
                        addScores(formdata, admNo);
                    }

                });
            } else {
                addScores(formdata, admNo);
            }
        }
    }
});


// ******************** GENERATE STUDENTS POSITIONS **********************
// **********************************************************************
const generatePositionLink = document.getElementById("generateposition-link")
const generatePositionForm = document.getElementById("generateposition-form")
const closegeneratePositionForm = document.getElementById("generateposition-closeicon")
const classnameForgeneratePosition = document.getElementById("classname-forgenposition")
const programmeForgeneratePosition = document.getElementById("programme-forgenposition")
const termForgeneratePosition = document.getElementById("term-forgenposition")
const sessionForgeneratePosition = document.getElementById("session-forgenposition")
const generatePositionButton = document.getElementById("generateposition-btn")
const generateAttendanceButton = document.getElementById("generateattendance-btn")

// open generate position form
generatePositionLink.addEventListener("click", (e) => {
    e.preventDefault();
    generatePositionForm.style.display = "block";
    sidebar.style.display = "none";
});

// close generate positions form
closegeneratePositionForm.addEventListener("click", (e) => {
    e.preventDefault();
    generatePositionForm.style.display = "none";
});

// generate positions
const generatePosition = (classname, programme, term, session) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/scores/generatePosition/?className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: "Positons can now display on students' report cards"
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// click button to request positions generation
generatePositionButton.addEventListener("click", (e) => {
    e.preventDefault();
    const className = classnameForgeneratePosition.value
    const programme = programmeForgeneratePosition.value
    const sessionName = sessionForgeneratePosition.value
    const termName = termForgeneratePosition.value

    if (programme == "select a programme" || className == "select a class") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input",
            text: "Check the programme or class you entered"
        });
    }
    else
        generatePosition(className, programme, termName, sessionName)
});

// generate attendance
const generateAttendance = (classname, programme, term, session) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/scores/generateAttendance/?className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: "Attendance has been generated"
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// click button to request attendance generation
generateAttendanceButton.addEventListener("click", (e) => {
    e.preventDefault();
    const className = classnameForgeneratePosition.value
    const programme = programmeForgeneratePosition.value
    const sessionName = sessionForgeneratePosition.value
    const termName = termForgeneratePosition.value

    if (programme == "select a programme" || className == "select a class") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input",
            text: "Check the programme or class you entered"
        });
    }
    else
        generateAttendance(className, programme, termName, sessionName)
});


// ******************** CLASS REPORT **************************************
// **********************************************************************
const reportClassScoresForm = document.getElementById("viewclassscores-form")
const closeClassReportFormBtn = document.getElementById("viewclassreport-icon")
const viewClassReportLink = document.getElementById("classreport-link")
const classnameForReportSelect = document.getElementById("classname-forclassreport")
const programmeForReportSelect = document.getElementById("programme-forclassreport")
const termForClassReport = document.getElementById("term-forclassreport")
const sessionForClassReport = document.getElementById("session-forclassreport")
const tableHeadClassReport = document.getElementById("classreport-tblhead")
const tableHeadRowClassReport = document.getElementById("classreport-tblheadrow")
const tableBodyForClassReport = document.getElementById("classreport-tblbody")
const viewClassReportButton = document.getElementById("viewclassreport-btn")



// open class report form
viewClassReportLink.addEventListener("click", (e) => {
    e.preventDefault();
    reportClassScoresForm.style.display = "block";
    sidebar.style.display = "none";
});

// close report form
closeClassReportFormBtn.addEventListener("click", (e) => {
    e.preventDefault();
    tableBodyForClassReport.innerHTML = "";
    tableHeadRowClassReport.innerHTML = "";
    reportClassScoresForm.style.display = "none";
});

// display class report
const displayClassReport = (classname, programme, term, session) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/scores/viewClassScores/?className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            // to list the students who dont have scores for the term
            let unscoredHtml = "";
            if (response.data.unscoredStudents.length > 0) {
                unscoredHtml = `
        <br>
        <div style="text-align:left;">
            <strong>Students without scores for this term (${response.data.unscoredCount}):</strong>
            <div style="
                margin-top:10px;
                max-height:220px;
                overflow-y:auto;
                border:1px solid #ddd;
                border-radius:5px;
                padding:10px;
                background:#f8f9fa;
            ">
                ${response.data.unscoredStudents
                        .map(
                            (student, index) =>
                                `<div style="margin-bottom:6px;">
                                 ${index + 1}. ${student.firstName} ${student.lastName} (${student.admNo})
                            </div>`
                        )
                        .join("")}
            </div>
        </div>
    `;
            }

            Swal.fire({
                icon: "success",
                title: "Successful",
                html: `
        <div style="text-align:left;">
            ${response.data.message}
            ${unscoredHtml}
        </div>
    `,
                width: "650px"
            });

            let tblserialnohead = document.createElement("th")
            let tbladmnohead = document.createElement("th")
            let tblnamehead = document.createElement("th")
            tblserialnohead.innerText = "Serial No"
            tbladmnohead.innerText = "Admission No"
            tblnamehead.innerText = "Name"
            tableHeadRowClassReport.appendChild(tblserialnohead)
            tableHeadRowClassReport.appendChild(tbladmnohead)
            tableHeadRowClassReport.appendChild(tblnamehead)

            let theclassSubjects = response.data.classSubjects
            for (let j = 0; j < theclassSubjects.length; j++) {
                let tblsubject = document.createElement("th")
                tblsubject.innerText = theclassSubjects[j]
                tableHeadRowClassReport.appendChild(tblsubject)
            }
            let tblmarksobtained = document.createElement("th")
            let tblavgpercentage = document.createElement("th")
            tblmarksobtained.innerText = "Mark Obtained"
            tblavgpercentage.innerText = "Average Percentage"
            tableHeadRowClassReport.appendChild(tblmarksobtained)
            tableHeadRowClassReport.appendChild(tblavgpercentage)

            for (let i = 0; i < response.data.classExists.length; i++) {
                let tblrow = document.createElement("tr")
                let tblserialno = document.createElement("th")
                let tbladmno = document.createElement("td")
                let tblname = document.createElement("td")
                tblserialno.innerText = i + 1
                tbladmno.innerText = response.data.classExists[i].admissionNumber
                tblname.innerText = response.data.classExists[i].student_name
                tblrow.appendChild(tblserialno)
                tblrow.appendChild(tbladmno)
                tblrow.appendChild(tblname)

                const requestedsession = response.data.classExists[i].scores.find(asession => asession.sessionName == session)
                if (requestedsession) {
                    const requestedterm = requestedsession.term.find(aterm => aterm.termName == term)

                    for (let k = 3; k < tableHeadRowClassReport.children.length - 2; k++) {
                        const subjectToAdd = requestedterm.subjects.find(asubject => asubject.subjectName == tableHeadRowClassReport.children[k].innerText)
                        let tbltotalscore = document.createElement("td")
                        if (subjectToAdd == undefined) { tbltotalscore.innerText = "" }
                        else tbltotalscore.innerText = subjectToAdd.totalScore
                        tblrow.appendChild(tbltotalscore)
                    }
                    let tblmark = document.createElement("td")
                    let tblpercentage = document.createElement("td")
                    tblmark.innerText = requestedterm.marksObtained.toFixed(2)
                    tblpercentage.innerText = requestedterm.avgPercentage.toFixed(2)
                    tblrow.appendChild(tblmark)
                    tblrow.appendChild(tblpercentage)
                }
                tableBodyForClassReport.appendChild(tblrow)
            }
            // Sort the class report table according to average percentage descending
            let classAverages = []
            for (n = 0; n <= tableBodyForClassReport.childElementCount - 1; n++) {
                classAverages.push(tableBodyForClassReport.children[n].lastElementChild.innerText)
            }
            let sorted_array = classAverages.sort(function (a, b) { return b - a });
            let newClassReportTable = document.createElement("tbody")
            for (n = 0; n <= sorted_array.length; n++) {
                for (m = 0; m <= tableBodyForClassReport.childElementCount - 1; m++) {
                    if (tableBodyForClassReport.children[m].lastElementChild.innerText == sorted_array[n]) {
                        tableBodyForClassReport.children[m].firstElementChild.innerText = n + 1
                        newClassReportTable.appendChild(tableBodyForClassReport.children[m])
                    }
                }
            }
            tableBodyForClassReport.innerHTML = newClassReportTable.innerHTML
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};


// display class scores on click of button
viewClassReportButton.addEventListener("click", (e) => {
    e.preventDefault();
    tableBodyForClassReport.innerHTML = "";
    tableHeadRowClassReport.innerHTML = "";
    tableBodyForAttendance.innerHTML = "";
    const className = classnameForReportSelect.value
    const programme = programmeForReportSelect.value
    const sessionName = sessionForClassReport.value
    const termName = termForClassReport.value

    if (programme == "select a programme" || className == "select a class") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input",
            text: "Check the programme or class you entered"
        });
    }
    else
        displayClassReport(className, programme, termName, sessionName)
});

// clear table body when class is changed
classnameForReportSelect.addEventListener("change", (e) => {
    e.preventDefault();
    tableBodyForClassReport.innerHTML = "";
    tableHeadRowClassReport.innerHTML = "";
});


// ******************** ATTENDANCE **************************************
// **********************************************************************
const attendanceForm = document.getElementById("markattendance-form")
const closeAttendanceFormIcon = document.getElementById("markattendance-icon")
const viewAttendanceLink = document.getElementById("markattendance-link")
const classnameForAttendanceSelect = document.getElementById("classname-forattendance")
const programmeForAttendanceSelect = document.getElementById("programme-forattendance")
const termForAttendance = document.getElementById("term-forattendance")
const sessionForAttendance = document.getElementById("session-forattendance")
const attendanceOptionSelect = document.getElementById("choice-forattendance")
const dateInputField = document.getElementById("date-inputfield")
const datepickIcon = document.getElementById("datepick-icon")
const attendanceChoiceDescripiton = document.getElementById("atdchoice-desc")
const submitRequestForAttendance = document.getElementById("submitrequest-btn")
// for mark attendance
const tableMarkAttendance = document.getElementById("markattendance-table")
const tableHeadAttendance = document.getElementById("markattendance-tblhead")
const tableBodyForAttendance = document.getElementById("markattendance-tblbody")
// for view attendance
const tableWklyAttendance = document.getElementById("wklyattendancereport-table")
const tableHeadWklyAttendance = document.getElementById("wklyattendance-tblhead")
const tableBodyForWklyAttendance = document.getElementById("wklyattendance-tblbody")
// for edit a student attendance
const atdAdmissionNoCol = document.getElementById("atdcol-foradmNo")
const admissionNoForAttendance = document.getElementById("admno-forattendance")
// for changing an attendance date
const atdNewDateCol = document.getElementById("atdcol-fornewDate")
const newDatepickForAttendance = document.getElementById("newdate-inputfield")


// open class attendance form
viewAttendanceLink.addEventListener("click", (e) => {
    e.preventDefault();
    attendanceForm.style.display = "block";
    sidebar.style.display = "none";
});

// change attendance option
attendanceOptionSelect.addEventListener("change", (e) => {
    e.preventDefault();
    tableWklyAttendance.style.display = "none";
    tableMarkAttendance.style.display = "block";
    tableBodyForAttendance.innerHTML = "";
    tableHeadAttendance.innerHTML = "";
    atdNewDateCol.style.display = "none";
    atdAdmissionNoCol.style.display = "none";

    if (attendanceOptionSelect.value == "mark attendance") {
        attendanceChoiceDescripiton.innerText = "Mark attendance for the day whose date you have selected"
        viewListRequest()
    }
    else if (attendanceOptionSelect.value == "view attendance") {
        attendanceChoiceDescripiton.innerText = "View attendance marked so far for this term"
    }
    else if (attendanceOptionSelect.value == "edit student attendance") {
        attendanceChoiceDescripiton.innerText = "Edit a day's attendance for a particular student"
        atdAdmissionNoCol.style.display = "block";
    }
    else if (attendanceOptionSelect.value == "change a date") {
        attendanceChoiceDescripiton.innerText = "Change a date mistakenly picked while marking an attendance"
        atdNewDateCol.style.display = "block";
    }
    else if (attendanceOptionSelect.value == "delete a day") {
        attendanceChoiceDescripiton.innerText = "Delete the attendance marked for a particular date."
    }
});

// submit request for attendance based on the option selected
submitRequestForAttendance.addEventListener("click", (e) => {
    e.preventDefault();
    if (attendanceOptionSelect.value == "Select Task") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input Detected",
            text: "You have not selected any task"
        });
    }
    if (attendanceOptionSelect.value == "view attendance") {
        tableMarkAttendance.style.display = "none"
        tableWklyAttendance.style.display = "block";
        tableBodyForWklyAttendance.innerHTML = "";
        tableHeadWklyAttendance.innerHTML = "";
        const className = classnameForAttendanceSelect.value
        const programme = programmeForAttendanceSelect.value
        const sessionName = sessionForAttendance.value
        const termName = termForAttendance.value

        displayWklyAttendanceReport(className, programme, termName, sessionName)
    }
    else if (attendanceOptionSelect.value == "mark attendance") {
        markAttendanceRequest()
    }
    else if (attendanceOptionSelect.value == "edit student attendance") {
        let admNo = admissionNoForAttendance.value;
        let termdate = dateInputField.value;
        if (admNo == "" || termdate == "") {
            Swal.fire({
                icon: "error",
                title: "Empty Input Detected",
                text: "Check that you have inputs for the student's admission number and date"
            });
        }
        else {
            const classname = classnameForAttendanceSelect.value
            const programme = programmeForAttendanceSelect.value
            const term = termForAttendance.value
            const session = sessionForAttendance.value
            const atdDate = {
                termdate
            }
            editStudentAttendance(admNo, classname, programme, term, session, atdDate)
        }
    }
    else if (attendanceOptionSelect.value == "change a date") {
        editAttendanceDateRequest()
    }
    else if (attendanceOptionSelect.value == "delete a day") {
        deleteDayAttendanceRequest()
    }
    else { }
});

// request to view list of students in class
const viewListRequest = () => {
    //clear table if already populated
    tableWklyAttendance.style.display = "none";
    tableMarkAttendance.style.display = "block";
    tableBodyForAttendance.innerHTML = "";
    tableHeadAttendance.innerHTML = "";
    // populate with fresh data
    let tblrowhead = document.createElement("tr")
    let tblserialnohead = document.createElement("th")
    let tbladmNohead = document.createElement("th")
    let tblnamehead = document.createElement("th")
    let tblpresent = document.createElement("th")
    tblserialnohead.innerText = "Serial No"
    tbladmNohead.innerText = "Adm No"
    tblnamehead.innerText = "Name"
    tblpresent.innerText = "Present"
    tblrowhead.appendChild(tblserialnohead)
    tblrowhead.appendChild(tbladmNohead)
    tblrowhead.appendChild(tblnamehead)
    tblrowhead.appendChild(tblpresent)
    for (let j = 0; j < studentNamesStore.length; j++) {
        let tblrow = document.createElement("tr")
        let tblserialno = document.createElement("th")
        let tblatdadmno = document.createElement("td")
        let tblname = document.createElement("td")
        let tblpresence = document.createElement("td")
        tblserialno.innerText = j + 1
        tblatdadmno.innerText = studentNamesStore[j].admission_number
        tblname.innerText = studentNamesStore[j].student_name
        tblpresence.innerHTML = `<i class="fa fa-check ispresenticon" id="ispresenticon"></i>`
        tblrow.appendChild(tblserialno)
        tblrow.appendChild(tblatdadmno)
        tblrow.appendChild(tblname)
        tblrow.appendChild(tblpresence)
        tableBodyForAttendance.appendChild(tblrow)
    }
    tableHeadAttendance.appendChild(tblrowhead)
};

// click class list to indicate present or absent
tableBodyForAttendance.addEventListener("click", (e) => {
    e.preventDefault();
    if (e.target.classList.contains("fa-check")) {
        e.target.classList.remove("fa-check")
    }
    else if (e.target.firstElementChild.classList.contains("fa")) {
        e.target.innerHTML = `<i class="fa fa-check ispresenticon" id="ispresenticon"></i>`
    }
});

// request to mark attendance on click of button
const markAttendanceRequest = () => {
    const classname = classnameForAttendanceSelect.value
    const programme = programmeForAttendanceSelect.value
    const term = termForAttendance.value
    const session = sessionForAttendance.value
    let attendance = []
    let student_name;
    let admissionNumber;
    let termdate = dateInputField.value;
    if (termdate == "") {
        Swal.fire({
            icon: "error",
            title: "Invalid input detected",
            text: "Please input a valid date, be sure to pick the correct one"
        });
    }
    else {
        Swal.fire({
            title: "Want to continue?",
            text: `You are about to mark attendance for ${termdate} of ${term} term, ${session} session`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, mark attendance!"
        }).then((result) => {
            if (result.isConfirmed) {
                for (let i = 0; i < tableBodyForAttendance.childElementCount; i++) {
                    let presence;
                    admissionNumber = tableBodyForAttendance.children[i].children[1].innerText
                    student_name = tableBodyForAttendance.children[i].children[2].innerText
                    if (tableBodyForAttendance.children[i].children[3].firstElementChild.classList.contains("fa-check")) {
                        presence = "yes"
                    }
                    else { presence = "no" }
                    let stdAttendance = {
                        admissionNumber,
                        student_name,
                        presence
                    }
                    attendance.push(stdAttendance)
                }
                markAttendance(attendance, classname, programme, term, session, termdate)
            }
        });
    }
};

// mark attendance 
const markAttendance = (stdattendance, classname, programme, term, session, termdate) => {
    let errorMsg;
    axios
        .post(`${baseUrl}/attendance2/markAttendance/?className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}&termdate=${termdate}`, stdattendance,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            dateInputField.value = "";
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// view attendance
const displayWklyAttendanceReport = (classname, programme, term, session) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/attendance2/viewAttendance/?className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                // text:  response.data.message
            });
            tableWklyAttendance.style.display = "block";

            const students = response.data.students;
            const dates = response.data.dates;

            // ---------- TABLE HEADER ----------
            let headerRow = document.createElement("tr");

            const thSerial = document.createElement("th");
            const thAdmNo = document.createElement("th");
            const thName = document.createElement("th");
            const thPercent = document.createElement("th");

            thSerial.innerText = "Serial No";
            thAdmNo.innerText = "Admission No";
            thName.innerText = "Name";
            thPercent.innerText = "Attendance %";

            headerRow.appendChild(thSerial);
            headerRow.appendChild(thAdmNo);
            headerRow.appendChild(thName);
            headerRow.appendChild(thPercent);

            // add term dates as columns
            dates.forEach(dateStr => {
                const thDate = document.createElement("th");
                const dateObj = new Date(dateStr);
                thDate.innerText = dateObj.toLocaleDateString();
                headerRow.appendChild(thDate);
            });

            tableHeadWklyAttendance.appendChild(headerRow);

            // ---------- STUDENT ROWS ----------
            students.forEach((student, index) => {
                const tr = document.createElement("tr");

                const tdSerial = document.createElement("th");
                tdSerial.innerText = index + 1;

                const tdAdmNo = document.createElement("td");
                tdAdmNo.innerText = student.admissionNumber;

                const tdName = document.createElement("td");
                tdName.innerText = student.student_name;

                const tdPercent = document.createElement("td");
                tdPercent.innerText = student.attendancePercentage + "%";

                tr.appendChild(tdSerial);
                tr.appendChild(tdAdmNo);
                tr.appendChild(tdName);
                tr.appendChild(tdPercent);

                // add attendance per date
                dates.forEach(dateStr => {
                    const td = document.createElement("td");
                    const status = student.attendanceByDate[dateStr];

                    if (status === true) {
                        td.innerText = "✔";
                        td.style.backgroundColor = "#368014";
                        td.style.color = "#fff";
                    } else if (status === false) {
                        td.innerText = "✖";
                        td.style.backgroundColor = "#970202";
                        td.style.color = "#fff";
                    } else {
                        td.innerText = "-"; // student joined late or no record
                    }

                    tr.appendChild(td);
                });

                tableBodyForWklyAttendance.appendChild(tr);
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
            tableWklyAttendance.style.display = "none";
        });
};

//change attendance status
const editStudentAttendance = (admNo, classname, programme, term, session, termdate) => {
    let errorMsg;
    axios
        .patch(`${baseUrl}/attendance2/changeAttendanceStatus/?admissionNumber=${admNo}&className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`, termdate,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            dateInputField.value = "";
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// request to change attendance date on click of button
const editAttendanceDateRequest = () => {
    let newDate = newDatepickForAttendance.value;
    let prevDate = dateInputField.value;
    if (newDate == "" || prevDate == "") {
        Swal.fire({
            icon: "error",
            title: "Invalid input detected",
            text: "Please input the previous and new dates"
        });
    }
    else {
        Swal.fire({
            title: "Are You Sure?",
            text: `You are about to change ${prevDate} to ${newDate} on your attendance register`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, change date!"
        }).then((result) => {
            if (result.isConfirmed) {
                const classname = classnameForAttendanceSelect.value
                const programme = programmeForAttendanceSelect.value
                const term = termForAttendance.value
                const session = sessionForAttendance.value
                const newdate = {
                    newDate
                }
                editAttendanceDate(prevDate, classname, programme, term, session, newdate)
            }
        });
    }
}

//change attendance date
const editAttendanceDate = (prevdate, classname, programme, term, session, newdate) => {
    let errorMsg;
    axios
        .patch(`${baseUrl}/attendance2/changeAttendanceDate/?prevDate=${prevdate}&className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`, newdate,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            dateInputField.value = "";
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// request to delete attendance for a day
const deleteDayAttendanceRequest = () => {
    let atdDate = dateInputField.value;
    if (atdDate == "") {
        Swal.fire({
            icon: "error",
            title: "Invalid input detected",
            text: "Please input the date"
        });
    }
    else {
        Swal.fire({
            title: "Are You Sure?",
            text: `You are about to delete attendance for ${atdDate} on your attendance register`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete date!"
        }).then((result) => {
            if (result.isConfirmed) {
                const classname = classnameForAttendanceSelect.value
                const programme = programmeForAttendanceSelect.value
                const term = termForAttendance.value
                const session = sessionForAttendance.value
                deleteDayAttendance(atdDate, classname, programme, term, session)
            }
        });
    }
}

//delete attendance for a day
const deleteDayAttendance = (attendanceDate, classname, programme, term, session) => {
    let errorMsg;
    axios
        .delete(`${baseUrl}/attendance2/deleteDayAttendance/?termdate=${attendanceDate}&className=${classname}&programme=${programme}&termName=${term}&sessionName=${session}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            dateInputField.value = "";
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// close attendance form
closeAttendanceFormIcon.addEventListener("click", (e) => {
    e.preventDefault();
    tableBodyForAttendance.innerHTML = "";
    tableHeadAttendance.innerHTML = "";
    tableBodyForWklyAttendance.innerHTML = "";
    tableHeadWklyAttendance.innerHTML = "";
    atdNewDateCol.style.display = "none";
    atdAdmissionNoCol.style.display = "none";
    attendanceForm.style.display = "none";
});


// ***********************************************************************************************
// ****************************** VIEW/SET/EDIT/DELETE ASSESSMENT ********************************

const setAssessmentLink = document.getElementById("setassessment-link")
const viewAssessmentLink = document.getElementById("viewassessment-link")
const delAssessmentLink = document.getElementById("deleteassessment-link")
const viewAssessmentForm = document.getElementById("studentassessment-form")
const setAssessmentForm = document.getElementById("setstudentassessment-form")
const delAssessmentForm = document.getElementById("delstudentassessment-form")
const deleteAssessmentText = document.getElementById("deleteassessment-text")
const viewAssessmentText = document.getElementById("viewassessment-text")
const setAssessmentText = document.getElementById("setassessment-text")

const tableOfLessons = document.getElementById("tableOfLessons")
const tableOfLessonsBody = document.getElementById("tableofLessonsBody")
const tableOfLessonsHeading = document.getElementById("tableOfLessonsHead")
const reloadAssessmentBtn = document.getElementById("cancelassessment-btn")
const closeAssessmentBtn = document.getElementById("closeassessment-btn")
const takeAssessmentStdProgramme = document.getElementById("takeassessment-studentprogramme")
const takeAssessmentStdClass = document.getElementById("takeassessment-studentclass")

const setAssessmentStdProgramme = document.getElementById("setassessment-studentprogramme")
const setAssessmentStdClass = document.getElementById("setassessment-studentclass")
const takeAssessmentLessonText = document.getElementById("takeassessment-lessontext")
const takeAssessmentLinktoLesson = document.getElementById("takeassessment-lessonlink")
const takeAssessmentText = document.getElementById("takeassessment-assessmenttext")
const takeAssessmentLinktoAssessment = document.getElementById("takeassessment-assessmentlink")
const takeAssessmentSubjectText = document.getElementById("takeassessment-subjecttext")
const takeAssessmentSubject = document.getElementById("takeassessment-subject")
const setcancelAssessmentBtn = document.getElementById("setcancelassessment-btn")
const submitDetailsToSetAssessmentBtn = document.getElementById("assessment-btn")
const submitDetailstoEditAssessmentBtn = document.getElementById("editassessment-btn")

const delAssessmentStdProgramme = document.getElementById("delassessment-studentprogramme")
const delAssessmentStdClass = document.getElementById("delassessment-studentclass")
const delAssessmentSubjectText = document.getElementById("delassessment-subjecttext")
const delAssessmentSubject = document.getElementById("delassessment-subject")
const setcloseAssessmentBtn = document.getElementById("setcloseassessment-btn")
const delcancelAssessmentBtn = document.getElementById("delcancelassessment-btn")
const delcloseAssessmentBtn = document.getElementById("delcloseassessment-btn")
const submitDetailstoDeleteAssessmentBtn = document.getElementById("deleteassessment-btn")


// display set assessment form
setAssessmentLink.addEventListener("click", (e) => {
    e.preventDefault();
    setAssessmentForm.style.display = "block"
    sidebar.style.display = "none";
});

// display view assessment form
viewAssessmentLink.addEventListener("click", (e) => {
    e.preventDefault();
    viewAssessmentForm.style.display = "block"
    sidebar.style.display = "none";
    const stdClass = takeAssessmentStdClass.value;
    const programme = takeAssessmentStdProgramme.value;
    getAssessmentLink(stdClass, programme)
});

// display delete assessment form
delAssessmentLink.addEventListener("click", (e) => {
    e.preventDefault();
    delAssessmentForm.style.display = "block"
    sidebar.style.display = "none";
});

// close view assessmnent form
closeAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    viewAssessmentForm.style.display = "none";
});

// reload view assessmnent form
reloadAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const stdClass = takeAssessmentStdClass.value;
    const programme = takeAssessmentStdProgramme.value;
    getAssessmentLink(stdClass, programme)
});

// close set assessmnent form
setcloseAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    setAssessmentForm.style.display = "none";
    takeAssessmentLinktoAssessment.value = ""
    takeAssessmentLinktoLesson.value = ""
    takeAssessmentSubject.value = ""
});

// clear set assessmnent form
setcancelAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    takeAssessmentLinktoAssessment.value = ""
    takeAssessmentLinktoLesson.value = ""
    takeAssessmentSubject.value = ""
});

// close delete assessmnent form
delcloseAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    delAssessmentForm.style.display = "none";
    takeAssessmentSubject.value = ""
});

// clear delete assessmnent form
delcancelAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    takeAssessmentSubject.value = ""
});

// submit request to set assessment
submitDetailsToSetAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const className = setAssessmentStdClass.value;
    const programme = setAssessmentStdProgramme.value;
    const assessmentLink = takeAssessmentLinktoAssessment.value;
    const lessonLink = takeAssessmentLinktoLesson.value;
    const subjectName = takeAssessmentSubject.value;
    if (assessmentLink == "" || lessonLink == "" || subjectName == "") {
        Swal.fire({
            icon: "error",
            title: "Empty Input Detected",
            text: "Check that you have inputs for all fields. Type 'none' if you want to omit a lesson/assessment"
        });
    }
    else if (subjectName == "none") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input Detected",
            text: "You need to input a valid subject. Subject cannot be omitted"
        });
    }
    else if (assessmentLink == "none" && lessonLink == "none") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input Detected",
            text: "You cannot omit a lesson and assessment at the same time"
        });
    }
    else {
        const formData = {
            className,
            programme,
            subjectName,
            assessmentLink,
            lessonLink
        }
        setAssessment(formData);
    }
});

// submit request to edit assessment
submitDetailstoEditAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const className = setAssessmentStdClass.value;
    const programme = setAssessmentStdProgramme.value;
    const assessmentLink = takeAssessmentLinktoAssessment.value;
    const lessonLink = takeAssessmentLinktoLesson.value;
    const subjectName = takeAssessmentSubject.value;
    if (className == "select your class" || programme == "select your programme") {
        Swal.fire({
            icon: "error",
            title: "Inavlid Input Detected",
            text: "Check the class or programme you selected"
        });
    }
    else if (assessmentLink == "" || lessonLink == "" || subjectName == "") {
        Swal.fire({
            icon: "error",
            title: "Empty Input Detected",
            text: "Check that you have inputs for all fields. Type 'none' if you want to omit a lesson/assessment"
        });
    }
    else if (subjectName == "none") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input Detected",
            text: "You need to input a valid subject. Subject cannot be omitted"
        });
    }
    else if (assessmentLink == "none" && lessonLink == "none") {
        Swal.fire({
            icon: "error",
            title: "Invalid Input Detected",
            text: "You cannot omit a lesson and assessment at the same time"
        });
    }
    else {
        const formData = {
            subjectName,
            assessmentLink,
            lessonLink
        }
        editAssessment(className, programme, formData);
    }
});

// submit request to delete assessment
submitDetailstoDeleteAssessmentBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const className = delAssessmentStdClass.value;
    const programme = delAssessmentStdProgramme.value;
    const subjectName = delAssessmentSubject.value;
    if (subjectName == "none" || subjectName == "") {
        Swal.fire({
            icon: "error",
            title: "Inavlid Input Detected",
            text: "Check that you have inputted a valid subject "
        });
    }
    else {
        const formData = {
            subjectName,
        }
        deleteAssessment(className, programme, formData);
    }
});

// get assessment link
const getAssessmentLink = (className, programme) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/assessment/getLink/?className=${className}&programme=${programme}`,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
            tableOfLessonsHeading.innerHTML = "";
            tableOfLessonsBody.innerHTML = "";
            const tblhead1 = document.createElement("th")
            const tblhead2 = document.createElement("th")
            const tblhead3 = document.createElement("th")
            tblhead1.innerText = "Subject"
            tblhead2.innerText = "lesson Link"
            tblhead3.innerText = "Assessment Link"
            tableOfLessonsHeading.appendChild(tblhead1)
            tableOfLessonsHeading.appendChild(tblhead2)
            tableOfLessonsHeading.appendChild(tblhead3)
            for (let count = 0; count < response.data.lessons.length; count++) {
                const tblrow = document.createElement("tr")
                const tblcol1 = document.createElement("td")
                const tblcol2 = document.createElement("td")
                const tblcol3 = document.createElement("td")
                tblcol1.innerText = response.data.lessons[count].subjectName
                tblcol2.innerText = response.data.lessons[count].lessonLink
                tblcol3.innerText = response.data.lessons[count].assessmentLink
                tblrow.appendChild(tblcol1)
                tblrow.appendChild(tblcol2)
                tblrow.appendChild(tblcol3)
                tableOfLessonsBody.appendChild(tblrow)
            }
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// set assessment
const setAssessment = (taskInfo) => {
    let errorMsg;
    axios
        .post(`${baseUrl}/assessment/setAssessment/`, taskInfo,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// edit assessment
const editAssessment = (className, programme, taskInfo) => {
    let errorMsg;
    axios
        .patch(`${baseUrl}/assessment/editAssessment/?className=${className}&programme=${programme}`, taskInfo,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// delete assessment
const deleteAssessment = (className, programme, taskInfo) => {
    let errorMsg;
    axios
        .patch(`${baseUrl}/assessment/removeAssessment/?className=${className}&programme=${programme}`, taskInfo,
            {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            }
        )
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
            delAssessmentSubject.value = "";
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};


// SET CLASS DETAILS
const setClassDetailsLink = document.getElementById("set-classdetails")
const setClassDetailsForm = document.getElementById("class-detailsform")
const sessionForClassDetails = document.getElementById("setdetails-session")
const termForClassDetails = document.getElementById("setdetails-term")
const formToSubmitDetails = document.getElementById("form-classdetails")
const noOfstudentsInClass = document.getElementById("noInClass")
const imgFile = document.getElementById("imgfile")
const closeSign = document.getElementById("closesign")
const setDetailsButton = document.getElementById("setclassdetails-btn")
const closeDetailsButton = document.getElementById("closeclassdetails-btn")
let imagesArray = []

// display set class details form
setClassDetailsLink.addEventListener("click", (e) => {
    e.preventDefault();
    setClassDetailsForm.style.display = "block"
    sidebar.style.display = "none";
});

// close set class details form
closeDetailsButton.addEventListener("click", (e) => {
    e.preventDefault();
    setClassDetailsForm.style.display = "none";
    imgFile.value = "";
    noOfstudentsInClass.value = "";
});

// preview signature chosen
function displayImages() {
    let images = ""
    const output = document.getElementById("output")
    imagesArray.forEach((image, index) => {
        images += `<div class="image">
                  <img src="${URL.createObjectURL(image)}" alt="image">
                  <span id="closesign" onclick="deleteImage(${index})">&times;</span>
                </div>`
    })
    output.innerHTML = images
}
// request for signature preview when input changes
imgFile.addEventListener("change", () => {
    const file = imgFile.files
    imagesArray.push(file[0])
    displayImages()
})
// delete signature chosen when cancel button is clicked
function deleteImage(index) {
    imagesArray.splice(index, 1)
    displayImages()
}

const setDetails = (className, programme, formData) => {
    let errorMsg;
    axios
        .post(`${baseUrl}/class/addDetails/?className=${className}&programme=${programme}`, formData,
            {
                headers: {
                    'Authorization': 'Bearer ' + token,
                    "Content-Type": "multipart/form-data"
                }
            }
        )
        .then(function (response) {
            console.log(response);
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });

        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// request to set details
formToSubmitDetails.addEventListener("submit", (e) => {
    e.preventDefault()
    const noInClass = noOfstudentsInClass.value;
    const className = teacherDetails.teacherClass;
    const programme = teacherDetails.teacherProgramme;
    if (noInClass == "" || imgFile.value == "") {
        Swal.fire({
            icon: "error",
            title: "Empty input detected",
            text: "Please fill in the details for each field"
        });
    }
    else {
        const formData = new FormData(formToSubmitDetails);
        const formDataObj = {};
        formData.forEach((value, key) => (formDataObj[key] = value));
        // console.log(formDataObj)
        setDetails(className, programme, formDataObj);
    }
});

// SWITCH CLASSES ************************************************************************
//****************************************************************************************
const switchClassesLink = document.getElementById("switchclass")
const switchClassesForm = document.getElementById("switchclass-form")
const switchClassCloseIcon = document.getElementById("switchclassclose-icon")
const switchClassProgrammes = document.getElementById("switchclass-programme")
const switchClassClasses = document.getElementById("switchclass-class")
const switchClassSubmitBtn = document.getElementById("switchclass-btn")
let assignedClassesStore = [];

// display switch class form
switchClassesLink.addEventListener("click", (e) => {
    e.preventDefault();
    sidebar.style.display = "none";
    getAssignedClasses()
});

// get classes assigned to staffer
const getAssignedClasses = (email) => {
    let errorMsg;
    axios
        .get(`${baseUrl}/staff/getClassesAssigned?email=${email}`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
            switchClassProgrammes.innerHTML = "";
            console.log(switchClassProgrammes)
            switchClassesForm.style.display = "block";

            assignedClassesStore = [...response.data.assignedClasses]

            //append each programme to programmes dropdown
            for (let n = 0; n < assignedClassesStore.length; n++) {
                let optionprg = document.createElement("option")
                optionprg.innerText = assignedClassesStore[n].class + "_" + assignedClassesStore[n].programme;
                switchClassProgrammes.appendChild(optionprg)
            }
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// change the programme to see corresponding class
switchClassProgrammes.addEventListener("change", (e) => {
    e.preventDefault();

    for (let n = 0; n < switchClassProgrammes.children.length; n++) {
        if (switchClassProgrammes.value == switchClassProgrammes.children[n].innerText)
            switchClassClasses.value = switchClassProgrammes.children[n].innerText
    }
});

// submit switch class form to change class
switchClassSubmitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const newClasstoSwitch = switchClassClasses.value.split("_");
    console.log(newClasstoSwitch)

    const teacherClass = newClasstoSwitch[0]
    const teacherProgramme = newClasstoSwitch[1]
    const formData = {
        teacherProgramme,
        teacherClass
    }
    switchClasses(formData)
});

// switch class for staffer
const switchClasses = (staffInfo) => {
    let errorMsg;
    axios
        .post(`${baseUrl}/staff/switchClass`, staffInfo, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(function (response) {
            console.log(response)
            Swal.fire({
                icon: "success",
                title: "Successful",
                text: response.data.message
            });
            getTeacherClass();
            displayStudentsByClass(1);
        })
        .catch(function (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log(error.response.data);
                console.log(error.response.status);
                console.log(error.response.headers);
                errorMsg = error.response.data.message
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                console.log(error.request);
                errorMsg = "Network Error"
            } else {
                // Something happened in setting up the request that triggered an Error
                console.log('Error', error.message);
                errorMsg = error.message
            }
            Swal.fire({
                icon: "error",
                title: "Error Processing Input",
                text: errorMsg
            });
        });
};

// close switch class form
switchClassCloseIcon.addEventListener("click", (e) => {
    e.preventDefault();
    switchClassProgrammes.innerHTML = "";
    switchClassClasses.value = "";
    switchClassesForm.style.display = "none";
});



// logout
logoutLink.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("access_token");
      // window.location.href = "https://riyadarabicschool.netlify.app/frontend/login.html"
    window.location.href = "http://127.0.0.1:5500/RiyadNew/frontend/login.html"
});



