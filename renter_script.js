/* =========================================================
   VALENCIA CITY PUBLIC MARKET
   LOGIN / REGISTER JAVASCRIPT

   THIS FILE IS FOR:
   LOGIN + REGISTER ONLY

   RENTER DASHBOARD USES:
   renter_dashboard.html
   renter_style.css
   renter_script.js
========================================================= */


/* =========================================================
   PAGE DETECTION
========================================================= */

const currentPage =
    window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();


/* =========================================================
   LOGIN / REGISTER ELEMENTS
========================================================= */

const loginCard =
    document.getElementById(
        "loginCard"
    );


const registerCard =
    document.getElementById(
        "registerCard"
    );


const loginForm =
    document.getElementById(
        "loginForm"
    );


const registerForm =
    document.getElementById(
        "registerForm"
    );


const goToRegister =
    document.getElementById(
        "goToRegister"
    );


const goToLogin =
    document.getElementById(
        "goToLogin"
    );


const togglePassword =
    document.getElementById(
        "togglePassword"
    );


const passwordInput =
    document.getElementById(
        "password"
    );


/* =========================================================
   REGISTER ROLE ELEMENTS
========================================================= */

const roleRenter =
    document.getElementById(
        "roleRenter"
    );


const roleStaff =
    document.getElementById(
        "roleStaff"
    );


const checkRenter =
    document.getElementById(
        "checkRenter"
    );


const checkStaff =
    document.getElementById(
        "checkStaff"
    );


const sectionLabel =
    document.getElementById(
        "sectionLabel"
    );


const agreeTerms =
    document.getElementById(
        "agreeTerms"
    );


const createAccountBtn =
    document.getElementById(
        "createAccountBtn"
    );


/* =========================================================
   MESSAGE MODAL ELEMENTS
========================================================= */

const msgOverlay =
    document.getElementById(
        "msgOverlay1"
    );


const msgCard =
    document.getElementById(
        "msgCard1"
    );


const msgTitle =
    document.getElementById(
        "msgTitle1"
    );


const msgText =
    document.getElementById(
        "msgText1"
    );


const msgOkBtn =
    document.getElementById(
        "msgOkBtn1"
    );


const msgCancelBtn =
    document.getElementById(
        "msgCancelBtn1"
    );


const msgIcon =
    document.getElementById(
        "msgIcon1"
    );


/* =========================================================
   CURRENT REGISTER ROLE
========================================================= */

let selectedRole = "renter";


/* =========================================================
   MESSAGE MODAL
========================================================= */

function showMessage(
    title,
    message,
    type = "warning",
    callback = null,
    showCancel = false
) {


    /* FALLBACK */

    if (!msgOverlay) {

        alert(message);


        if (callback) {

            callback();

        }


        return;

    }


    /* TITLE */

    msgTitle.textContent =
        title;


    /* MESSAGE */

    msgText.textContent =
        message;


    /* RESET CARD TYPE */

    if (msgCard) {

        msgCard.classList.remove(
            "success",
            "error",
            "warning"
        );


        msgCard.classList.add(
            type
        );

    }


    /* =====================================================
       ICON
    ====================================================== */

    let iconPath =
        "Images/Icons/warning.png";


    let iconAlt =
        "Warning";


    if (type === "success") {

        iconPath =
            "Images/Icons/success.png";

        iconAlt =
            "Success";

    }


    if (type === "error") {

        iconPath =
            "Images/Icons/error.png";

        iconAlt =
            "Error";

    }


    if (msgIcon) {

        msgIcon.innerHTML = `

            <img
                src="${iconPath}"
                alt="${iconAlt}"
                class="msg-status-icon"
            >

        `;

    }


    /* =====================================================
       CANCEL BUTTON
    ====================================================== */

    if (msgCancelBtn) {

        msgCancelBtn.style.display =
            showCancel
                ? "block"
                : "none";

    }


    /* =====================================================
       OK BUTTON
    ====================================================== */

    if (msgOkBtn) {

        msgOkBtn.onclick =
            function () {

                closeMessage();


                if (callback) {

                    callback();

                }

            };

    }


    /* =====================================================
       CANCEL BUTTON
    ====================================================== */

    if (msgCancelBtn) {

        msgCancelBtn.onclick =
            function () {

                closeMessage();

            };

    }


    /* =====================================================
       SHOW
    ====================================================== */

    msgOverlay.classList.add(
        "show"
    );


    msgOverlay.setAttribute(
        "aria-hidden",
        "false"
    );

}


/* =========================================================
   CLOSE MESSAGE
========================================================= */

function closeMessage() {

    if (!msgOverlay) {

        return;

    }


    msgOverlay.classList.remove(
        "show"
    );


    msgOverlay.setAttribute(
        "aria-hidden",
        "true"
    );

}


/* =========================================================
   CLOSE MODAL OUTSIDE
========================================================= */

if (msgOverlay) {

    msgOverlay.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                msgOverlay
            ) {

                closeMessage();

            }

        }
    );

}


/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key ===
            "Escape"
        ) {

            closeMessage();

        }

    }
);


/* =========================================================
   LOGIN → REGISTER
========================================================= */

if (
    goToRegister &&
    loginCard &&
    registerCard
) {

    goToRegister.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            loginCard.classList.add(
                "hidden"
            );


            registerCard.classList.remove(
                "hidden"
            );


            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }
    );

}


/* =========================================================
   REGISTER → LOGIN
========================================================= */

if (
    goToLogin &&
    loginCard &&
    registerCard
) {

    goToLogin.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            registerCard.classList.add(
                "hidden"
            );


            loginCard.classList.remove(
                "hidden"
            );


            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }
    );

}


/* =========================================================
   PASSWORD TOGGLE
========================================================= */

function togglePass(
    inputId,
    iconId
) {

    const input =
        document.getElementById(
            inputId
        );


    const icon =
        document.getElementById(
            iconId
        );


    if (!input) {

        return;

    }


    /* SHOW PASSWORD */

    if (
        input.type ===
        "password"
    ) {

        input.type =
            "text";


        if (icon) {

            icon.src =
                "Images/Icons/hide.png";


            icon.alt =
                "Hide Password";

        }

    }


    /* HIDE PASSWORD */

    else {

        input.type =
            "password";


        if (icon) {

            icon.src =
                "Images/Icons/show.png";


            icon.alt =
                "Show Password";

        }

    }

}


/* =========================================================
   LOGIN PASSWORD TOGGLE
========================================================= */

if (
    togglePassword &&
    passwordInput
) {

    togglePassword.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            togglePass(
                "password",
                "toggleIcon"
            );

        }
    );

}


/* =========================================================
   REGISTER PASSWORD TOGGLES
========================================================= */

document.querySelectorAll(
    ".toggle-btn[data-target]"
).forEach(
    function (button) {

        button.addEventListener(
            "click",
            function (event) {

                event.preventDefault();


                const inputId =
                    button.dataset.target;


                const iconId =
                    button.dataset.icon;


                togglePass(
                    inputId,
                    iconId
                );

            }
        );

    }
);


/* =========================================================
   LOGIN
========================================================= */

if (loginForm) {

    let loginSubmitting = false;
    const loginSubmitBtn = loginForm.querySelector('button[type="submit"]');

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (loginSubmitting) {

                return;

            }


            /* =================================================
               INPUTS
            ================================================== */

            const usernameElement =
                document.getElementById(
                    "username"
                );


            const passwordElement =
                document.getElementById(
                    "password"
                );


            if (
                !usernameElement ||
                !passwordElement
            ) {

                return;

            }


            const username =
                usernameElement.value
                    .trim()
                    .toLowerCase();


            const password =
                passwordElement.value;


            /* =================================================
               EMPTY FIELDS
            ================================================== */

            if (
                !username &&
                !password
            ) {

                showMessage(
                    "Login Required",
                    "Please enter your username and password.",
                    "warning"
                );

                return;

            }


            /* USERNAME */

            if (!username) {

                showMessage(
                    "Username Required",
                    "Please enter your username.",
                    "warning"
                );


                usernameElement.focus();


                return;

            }


            /* PASSWORD */

            if (!password) {

                showMessage(
                    "Password Required",
                    "Please enter your password.",
                    "warning"
                );


                passwordElement.focus();


                return;

            }


            /* =================================================
               FIND ACCOUNT
               Built-in demo accounts and saved users
               are both checked by the shared data layer.
            ================================================== */

            if (!window.ValcityAPI) {

                showMessage(
                    "Login Unavailable",
                    "The sign-in file did not load. Check that shared/valcity_api.js is in the project.",
                    "error"
                );

                return;

            }


            loginSubmitting = true;
            if (loginSubmitBtn) {
                loginSubmitBtn.disabled = true;
            }

            let loginResult;
            try {
                loginResult = await ValcityAPI.login(
                    username,
                    password
                );
            } finally {
                loginSubmitting = false;
                if (loginSubmitBtn) {
                    loginSubmitBtn.disabled = false;
                }
            }


            if (!loginResult.ok) {

                showMessage(
                    loginResult.code === "pending"
                        ? "Account Pending"
                        : "Login Failed",
                    loginResult.message,
                    loginResult.code === "credentials"
                        ? "error"
                        : "warning"
                );

                return;

            }


            const account =
                loginResult.account;


            /* =================================================
               SAVE SESSION
            ================================================== */

            sessionStorage.setItem(
                "isLoggedIn",
                "true"
            );


            sessionStorage.setItem(
                "userRole",
                account.role
            );


            sessionStorage.setItem(
                "username",
                account.username
            );


            sessionStorage.setItem(
                "fullName",
                account.name
            );

            sessionStorage.setItem(
                "userId",
                account.userId
            );


            sessionStorage.setItem(
                "tenantId",
                account.tenantId
            );


            /* =================================================
               LOGIN SUCCESS
            ================================================== */

            showMessage(
                "Login Successful",
                `Welcome, ${account.name}.`,
                "success",
                function () {

                    window.location.href =
                        account.redirect;

                }
            );

        }
    );

}


/* =========================================================
   ROLE SELECTION
========================================================= */

function selectRole(role) {

    selectedRole =
        role;


    /* =====================================================
       RENTER
    ====================================================== */

    if (
        role === "renter"
    ) {

        if (roleRenter) {

            roleRenter.classList.add(
                "active"
            );

        }


        if (roleStaff) {

            roleStaff.classList.remove(
                "active"
            );

        }


        if (checkRenter) {

            checkRenter.classList.remove(
                "hidden"
            );

        }


        if (checkStaff) {

            checkStaff.classList.add(
                "hidden"
            );

        }


        if (sectionLabel) {

            sectionLabel.textContent =
                "RENTER INFORMATION";

        }

    }


    /* =====================================================
       STAFF
    ====================================================== */

    if (
        role === "staff"
    ) {

        if (roleStaff) {

            roleStaff.classList.add(
                "active"
            );

        }


        if (roleRenter) {

            roleRenter.classList.remove(
                "active"
            );

        }


        if (checkStaff) {

            checkStaff.classList.remove(
                "hidden"
            );

        }


        if (checkRenter) {

            checkRenter.classList.add(
                "hidden"
            );

        }


        if (sectionLabel) {

            sectionLabel.textContent =
                "STAFF INFORMATION";

        }

    }

}


/* =========================================================
   RENTER ROLE CLICK
========================================================= */

if (roleRenter) {

    roleRenter.addEventListener(
        "click",
        function () {

            selectRole(
                "renter"
            );

        }
    );

}


/* =========================================================
   STAFF ROLE CLICK
========================================================= */

if (roleStaff) {

    roleStaff.addEventListener(
        "click",
        function () {

            selectRole(
                "staff"
            );

        }
    );

}


/* =========================================================
   TERMS CHECKBOX
========================================================= */

let registerSubmitting = false;

if (
    agreeTerms &&
    createAccountBtn
) {

    agreeTerms.addEventListener(
        "change",
        function () {

            createAccountBtn.disabled =
                registerSubmitting || !agreeTerms.checked;

        }
    );

}


/* =========================================================
   MOBILE NUMBER
   NUMBERS ONLY
========================================================= */

const regMobile =
    document.getElementById(
        "regMobile"
    );


if (regMobile) {

    regMobile.addEventListener(
        "input",
        function () {

            this.value =
                this.value
                    .replace(
                        /\D/g,
                        ""
                    )
                    .slice(
                        0,
                        11
                    );

        }
    );

}


/* =========================================================
   REGISTER
========================================================= */

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (registerSubmitting) {

                return;

            }


            /* =================================================
               INPUTS
            ================================================== */

            const fullName =
                document.getElementById(
                    "regFullName"
                )?.value.trim() || "";


            const mobile =
                document.getElementById(
                    "regMobile"
                )?.value.trim() || "";


            const username =
                document.getElementById(
                    "regUsername"
                )?.value.trim() || "";


            const email =
                document.getElementById(
                    "regEmail"
                )?.value.trim() || "";


            const password =
                document.getElementById(
                    "regPassword"
                )?.value;


            const confirmPassword =
                document.getElementById(
                    "regConfirmPassword"
                )?.value;


            /* =================================================
               FULL NAME
            ================================================== */

            if (!fullName) {

                showMessage(
                    "Full Name Required",
                    "Please enter your full name.",
                    "warning"
                );

                return;

            }


            /* =================================================
               MOBILE
            ================================================== */

            if (!mobile) {

                showMessage(
                    "Mobile Number Required",
                    "Please enter your mobile number.",
                    "warning"
                );

                return;

            }


            if (
                !/^09\d{9}$/.test(
                    mobile
                )
            ) {

                showMessage(
                    "Invalid Mobile Number",
                    "Please enter a valid 11-digit Philippine mobile number starting with 09.",
                    "warning"
                );

                return;

            }


            /* =================================================
               USERNAME
            ================================================== */

            if (!username) {

                showMessage(
                    "Username Required",
                    "Please enter a username.",
                    "warning"
                );

                return;

            }


            if (
                username.length < 4
            ) {

                showMessage(
                    "Invalid Username",
                    "Username must contain at least 4 characters.",
                    "warning"
                );

                return;

            }


            /* =================================================
               EMAIL (OPTIONAL)
            ================================================== */

            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (
                email !== "" &&
                !emailPattern.test(
                    email
                )
            ) {

                showMessage(
                    "Invalid Email",
                    "Please enter a valid email address.",
                    "warning"
                );

                return;

            }


            /* =================================================
               PASSWORD
            ================================================== */

            if (!password) {

                showMessage(
                    "Password Required",
                    "Please create a password.",
                    "warning"
                );

                return;

            }


            if (
                password.length < 8
            ) {

                showMessage(
                    "Weak Password",
                    "Password must contain at least 8 characters.",
                    "warning"
                );

                return;

            }


            /* =================================================
               CONFIRM PASSWORD
            ================================================== */

            if (!confirmPassword) {

                showMessage(
                    "Confirm Password",
                    "Please confirm your password.",
                    "warning"
                );

                return;

            }


            if (
                password !==
                confirmPassword
            ) {

                showMessage(
                    "Password Mismatch",
                    "Password and confirm password do not match.",
                    "error"
                );

                return;

            }


            /* =================================================
               TERMS
            ================================================== */

            if (
                !agreeTerms ||
                !agreeTerms.checked
            ) {

                showMessage(
                    "Terms Required",
                    "Please agree to the Terms and Conditions and Privacy Policy.",
                    "warning"
                );

                return;

            }


            /* =================================================
               CREATE ACCOUNT
               Saved by the shared data layer. New accounts
               wait for approval by the market office.
            ================================================== */

            if (!window.ValcityAPI) {

                showMessage(
                    "Registration Unavailable",
                    "The sign-up file did not load. Check that shared/valcity_api.js is in the project.",
                    "error"
                );

                return;

            }


            registerSubmitting = true;
            if (createAccountBtn) {
                createAccountBtn.disabled = true;
            }

            let created;
            try {
                created = await ValcityAPI.register({

                    fullName: fullName,

                    mobile: mobile,

                    username: username,

                    email: email,

                    password: password,

                    role: "renter", // only renters sign themselves up; staff accounts come from the admin

                });
            } finally {
                registerSubmitting = false;
                if (createAccountBtn) {
                    createAccountBtn.disabled = !(agreeTerms && agreeTerms.checked);
                }
            }


            if (!created.ok) {

                const errorTitle =
                    created.code === "username"
                        ? (created.status === 409 ? "Username Already Exists" : "Invalid Username")
                        : created.code === "email"
                            ? (created.status === 409 ? "Email Already Registered" : "Invalid Email")
                            : "Registration Failed";

                showMessage(
                    errorTitle,
                    created.message,
                    "error"
                );

                return;

            }


            /* =================================================
               REGISTRATION SUCCESS
            ================================================== */

            showMessage(
                "Registration Successful",
                "Your account was created and is waiting for approval by the market office. You can sign in once it is approved.",
                "success",
                function () {


                    /* RESET FORM */

                    registerForm.reset();


                    /* DEFAULT ROLE */

                    selectRole(
                        "renter"
                    );


                    /* DISABLE CREATE */

                    if (
                        createAccountBtn
                    ) {

                        createAccountBtn.disabled =
                            true;

                    }


                    /* SHOW LOGIN */

                    registerCard.classList.add(
                        "hidden"
                    );


                    loginCard.classList.remove(
                        "hidden"
                    );


                    /* PUT USERNAME */

                    const loginUsername =
                        document.getElementById(
                            "username"
                        );


                    const loginPassword =
                        document.getElementById(
                            "password"
                        );


                    if (loginUsername) {

                        loginUsername.value =
                            username;

                    }


                    if (loginPassword) {

                        loginPassword.value =
                            "";

                    }


                    /* SCROLL TOP */

                    window.scrollTo({

                        top: 0,

                        behavior: "smooth"

                    });

                }
            );

        }
    );

}


/* =========================================================
   INITIAL REGISTER ROLE
========================================================= */

if (
    roleRenter
) {

    selectRole(
        "renter"
    );

}


/* =========================================================
   LOGIN PAGE ONLY
========================================================= */

if (
    currentPage === "" ||
    currentPage === "index.html" ||
    currentPage === "login.html"
) {

    /*
       Login/Register page does not need
       dashboard portal protection.

       Dashboard protection is handled
       by each portal's own JavaScript.
    */

}