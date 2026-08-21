/* =====================================================
   PINMARKET JAVASCRIPT
   ===================================================== */


/* =====================================================
   STORE SETTINGS
   ===================================================== */

const STORE_NAME = "PinMarket Store";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CUSTOM_PIN_PRICE = 35;


/* =====================================================
   CART & ORDERS
   ===================================================== */

let cart = [];

let orders =
    JSON.parse(
        localStorage.getItem("pinMarketOrders")
    ) || [];


/* =====================================================
   DESIGN FILE ELEMENTS
   ===================================================== */

const designInput =
    document.getElementById("custom-design");

const fileNameDisplay =
    document.getElementById("file-name");

const designPreview =
    document.getElementById("design-preview");

const designPreviewContent =
    document.getElementById("design-preview-content");


/* =====================================================
   DESIGN FILE PREVIEW
   ===================================================== */

if (designInput) {

    designInput.addEventListener(
        "change",
        function () {

            const file =
                this.files[0];

            if (!file) {

                clearDesignPreview();

                return;
            }


            /* ================= FILE SIZE ================= */

            if (file.size > MAX_FILE_SIZE) {

                alert(
                    "The selected file is too large.\n\n" +
                    "Maximum file size is 5 MB."
                );

                this.value = "";

                clearDesignPreview();

                return;
            }


            /* ================= FILE TYPE ================= */

            const allowedTypes = [
                "image/png",
                "image/jpeg",
                "image/webp",
                "application/pdf"
            ];


            if (
                !allowedTypes.includes(
                    file.type
                )
            ) {

                alert(
                    "Please upload a PNG, JPG, JPEG, WEBP, or PDF file."
                );

                this.value = "";

                clearDesignPreview();

                return;
            }


            /* ================= FILE NAME ================= */

            fileNameDisplay.style.display =
                "block";

            fileNameDisplay.innerHTML =
                "📎 <strong>Selected:</strong> " +
                escapeHTML(file.name);


            /* ================= PREVIEW ================= */

            const reader =
                new FileReader();


            reader.onload =
                function (event) {

                    designPreview.style.display =
                        "block";


                    if (
                        file.type.startsWith("image/")
                    ) {

                        designPreviewContent.innerHTML = `

                            <img
                                src="${event.target.result}"
                                alt="Uploaded Design Preview"
                            >

                        `;

                    }

                    else {

                        designPreviewContent.innerHTML = `

                            <div class="pdf-preview">

                                <div class="pdf-preview-icon">
                                    📄
                                </div>

                                <strong>
                                    PDF Design
                                </strong>

                                <span>
                                    ${escapeHTML(file.name)}
                                </span>

                            </div>

                        `;

                    }

                };


            reader.onerror =
                function () {

                    alert(
                        "There was a problem reading your design file."
                    );

                    clearDesignPreview();

                };


            reader.readAsDataURL(file);

        }
    );

}


/* =====================================================
   CLEAR DESIGN PREVIEW
   ===================================================== */

function clearDesignPreview() {

    if (fileNameDisplay) {

        fileNameDisplay.style.display =
            "none";

        fileNameDisplay.textContent =
            "";

    }


    if (designPreview) {

        designPreview.style.display =
            "none";

    }


    if (designPreviewContent) {

        designPreviewContent.innerHTML = `

            <div class="no-design">

                Your uploaded design will appear here.

            </div>

        `;

    }

}


/* =====================================================
   ADD NORMAL PRODUCT
   ===================================================== */

function addToCart(
    name,
    price,
    image
) {

    cart.push({

        name: name,

        price: price,

        quantity: 1,

        image: image,

        isCustom: false

    });


    updateCart();


    alert(
        name +
        " has been added to your cart!"
    );
}


/* =====================================================
   ADD CUSTOM PIN
   ===================================================== */

function addCustomPin() {

    const name =
        document
            .getElementById("custom-name")
            .value
            .trim();


    const designType =
        document
            .getElementById("custom-design-type")
            .value;


    const quantity =
        Number(
            document
                .getElementById("custom-quantity")
                .value
        );


    const file =
        designInput.files[0];


    /* ================= VALIDATION ================= */

    if (name === "") {

        alert(
            "Please enter a name for your custom pin."
        );

        return;
    }


    if (
        !Number.isInteger(quantity) ||
        quantity < 1
    ) {

        alert(
            "Quantity must be at least 1."
        );

        return;
    }


    if (!file) {

        alert(
            "Please attach your desired design."
        );

        return;
    }


    if (file.size > MAX_FILE_SIZE) {

        alert(
            "The selected file is too large.\n\n" +
            "Maximum file size is 5 MB."
        );

        return;
    }


    const allowedTypes = [

        "image/png",

        "image/jpeg",

        "image/webp",

        "application/pdf"

    ];


    if (
        !allowedTypes.includes(
            file.type
        )
    ) {

        alert(
            "Please upload a PNG, JPG, JPEG, WEBP, or PDF file."
        );

        return;
    }


    /* ================= PRICE ================= */

    const totalPrice =
        CUSTOM_PIN_PRICE *
        quantity;


    /* ================= READ FILE ================= */

    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            const designData =
                event.target.result;


            /* ================= ADD TO CART ================= */

            cart.push({

                name:
                    "Custom Pin - " +
                    name,

                price:
                    totalPrice,

                quantity:
                    quantity,

                isCustom:
                    true,

                customName:
                    name,

                designType:
                    designType,

                designName:
                    file.name,

                designMimeType:
                    file.type,

                designData:
                    designData

            });


            updateCart();


            /* ================= CLEAR FORM ================= */

            document
                .getElementById("custom-name")
                .value = "";


            document
                .getElementById("custom-quantity")
                .value = 1;


            designInput.value = "";


            clearDesignPreview();


            alert(
                "Your custom pin and design have been added to the cart!"
            );

        };


    reader.onerror =
        function () {

            alert(
                "There was a problem reading your design file."
            );

        };


    reader.readAsDataURL(file);
}


/* =====================================================
   UPDATE CART
   ===================================================== */

function updateCart() {

    const cartItems =
        document.getElementById("cart-items");


    const cartCount =
        document.getElementById("cart-count");


    const cartTotal =
        document.getElementById("cart-total");


    cartItems.innerHTML =
        "";


    let total = 0;


    cart.forEach(
        function (item, index) {

            total += item.price;


            const div =
                document.createElement("div");


            div.className =
                "cart-item";


            let imageHTML = "";


            if (
                item.image
            ) {

                imageHTML = `

                    <img
                        class="cart-item-image"
                        src="${escapeHTML(item.image)}"
                        alt="${escapeHTML(item.name)}"
                    >

                `;

            }

            else if (
                item.isCustom &&
                item.designData &&
                item.designMimeType.startsWith("image/")
            ) {

                imageHTML = `

                    <img
                        class="cart-item-image"
                        src="${item.designData}"
                        alt="Custom Design"
                    >

                `;

            }

            else {

                imageHTML = `

                    <div class="cart-item-image"
                         style="display:flex;align-items:center;justify-content:center;font-size:25px;">

                        📌

                    </div>

                `;

            }


            let attachmentHTML = "";


            if (item.isCustom) {

                attachmentHTML = `

                    <small>
                        🎨
                        ${escapeHTML(item.designType)}
                        <br>
                        📎
                        ${escapeHTML(item.designName)}
                    </small>

                `;

            }


            div.innerHTML = `

                <div class="cart-item-info">

                    ${imageHTML}

                    <div class="cart-item-text">

                        <strong>
                            ${escapeHTML(item.name)}
                        </strong>

                        ${attachmentHTML}

                    </div>

                </div>


                <div>

                    <strong>
                        ₱${item.price.toFixed(2)}
                    </strong>

                    <button
                        onclick="removeItem(${index})">

                        ✕

                    </button>

                </div>

            `;


            cartItems.appendChild(div);

        }
    );


    cartCount.textContent =
        cart.length;


    cartTotal.textContent =
        total.toFixed(2);
}


/* =====================================================
   REMOVE CART ITEM
   ===================================================== */

function removeItem(index) {

    cart.splice(
        index,
        1
    );

    updateCart();
}


/* =====================================================
   CART MODAL
   ===================================================== */

function openCart() {

    document
        .getElementById("cart-modal")
        .style.display =
        "flex";
}


function closeCart() {

    document
        .getElementById("cart-modal")
        .style.display =
        "none";
}


/* =====================================================
   PIN IMAGE PREVIEW
   ===================================================== */

function openPinPreview(
    image,
    title
) {

    document
        .getElementById("pin-preview-image")
        .src =
        image;


    document
        .getElementById("pin-preview-image")
        .alt =
        title;


    document
        .getElementById("pin-preview-title")
        .textContent =
        title;


    document
        .getElementById("pin-preview-modal")
        .style.display =
        "flex";
}


function closePinPreview() {

    document
        .getElementById("pin-preview-modal")
        .style.display =
        "none";
}


/* =====================================================
   CHECKOUT
   ===================================================== */

function openCheckout() {

    if (
        cart.length === 0
    ) {

        alert(
            "Your cart is empty."
        );

        return;
    }


    let total = 0;


    cart.forEach(
        function (item) {

            total += item.price;

        }
    );


    document
        .getElementById("checkout-total")
        .textContent =
        total.toFixed(2);


    closeCart();


    document
        .getElementById("checkout-modal")
        .style.display =
        "flex";
}


function closeCheckout() {

    document
        .getElementById("checkout-modal")
        .style.display =
        "none";
}


/* =====================================================
   PLACE ORDER
   ===================================================== */

function placeOrder() {

    const customerName =
        document
            .getElementById("customer-name")
            .value
            .trim();


    const customerContact =
        document
            .getElementById("customer-contact")
            .value
            .trim();


    const paymentMethod =
        document
            .getElementById("payment-method")
            .value;


    /* ================= VALIDATION ================= */

    if (
        customerName === ""
    ) {

        alert(
            "Please enter your name."
        );

        return;
    }


    if (
        customerContact === ""
    ) {

        alert(
            "Please enter your contact number."
        );

        return;
    }


    if (
        cart.length === 0
    ) {

        alert(
            "Your cart is empty."
        );

        return;
    }


    /* ================= CALCULATE TOTAL ================= */

    let total = 0;


    cart.forEach(
        function (item) {

            total += item.price;

        }
    );


    /* ================= ORDER NUMBER ================= */

    const orderNumber =
        "PM-" +
        Date.now()
            .toString()
            .slice(-6);


    /* ================= DATES ================= */

    const orderDate =
        new Date();


    const cancellationDeadline =
        new Date(
            orderDate.getTime() +
            (24 * 60 * 60 * 1000)
        );


    /* ================= NEW ORDER ================= */

    const newOrder = {

        id:
            orderNumber,

        customerName:
            customerName,

        contact:
            customerContact,

        pickupLocation:
            STORE_NAME,

        payment:
            paymentMethod,

        items:
            JSON.parse(
                JSON.stringify(cart)
            ),

        total:
            total,

        createdAt:
            orderDate.toISOString(),

        cancellationDeadline:
            cancellationDeadline.toISOString(),

        status:
            "Pending",

        cancelled:
            false

    };


    orders.push(
        newOrder
    );


    /* ================= SAVE ================= */

    saveOrders();


    /* ================= CLEAR CART ================= */

    cart = [];


    updateCart();


    /* ================= CLEAR FORM ================= */

    document
        .getElementById("customer-name")
        .value =
        "";


    document
        .getElementById("customer-contact")
        .value =
        "";


    closeCheckout();


    /* ================= UPDATE DISPLAY ================= */

    displayCustomerOrders();

    displayAdminOrders();


    /* ================= SUCCESS ================= */

    alert(

        "ORDER SUCCESSFUL!\n\n" +

        "Order Number: " +
        orderNumber +

        "\n\n" +

        "Total: ₱" +
        total.toFixed(2) +

        "\n\n" +

        "Payment: " +
        paymentMethod +

        "\n\n" +

        "Pick Up Location: " +
        STORE_NAME +

        "\n\n" +

        "Please pick up your order at our store." +

        "\n\n" +

        "The owner has received your order." +

        "\n\n" +

        "You have 24 hours to cancel this order."

    );


    document
        .getElementById("my-orders")
        .scrollIntoView({
            behavior: "smooth"
        });
}


/* =====================================================
   SAVE ORDERS
   ===================================================== */

function saveOrders() {

    try {

        localStorage.setItem(
            "pinMarketOrders",
            JSON.stringify(orders)
        );

    }

    catch (error) {

        console.error(error);

        alert(
            "The order could not be saved because the browser storage is full. Try using smaller design files."
        );

    }
}


/* =====================================================
   DISPLAY CUSTOMER ORDERS
   ===================================================== */

function displayCustomerOrders() {

    const container =
        document.getElementById(
            "customer-orders"
        );


    if (
        orders.length === 0
    ) {

        container.innerHTML = `

            <div class="empty-orders">

                You don't have any orders yet.

            </div>

        `;

        return;
    }


    container.innerHTML =
        "";


    const reversedOrders =
        [...orders].reverse();


    reversedOrders.forEach(
        function (order) {

            const cancellation =
                getCancellationStatus(
                    order
                );


            let itemHTML =
                "";


            order.items.forEach(
                function (item) {

                    let designHTML =
                        "";


                    if (
                        item.isCustom &&
                        item.designData
                    ) {

                        if (
                            item.designMimeType &&
                            item.designMimeType.startsWith("image/")
                        ) {

                            designHTML = `

                                <div class="order-design-preview">

                                    🎨
                                    <strong>
                                        Custom Design:
                                    </strong>

                                    ${escapeHTML(item.designName)}

                                    <img
                                        src="${item.designData}"
                                        alt="Customer Design"
                                    >

                                </div>

                            `;

                        }

                        else {

                            designHTML = `

                                <div class="order-design-preview">

                                    📄
                                    <strong>
                                        Custom Design:
                                    </strong>

                                    ${escapeHTML(item.designName)}

                                    <div class="order-pdf">
                                        PDF Design Attached
                                    </div>

                                </div>

                            `;

                        }

                    }


                    itemHTML += `

                        <div>

                            ${escapeHTML(item.name)}

                            -

                            ₱${item.price.toFixed(2)}

                            ${designHTML}

                        </div>

                    `;

                }
            );


            let cancelButton =
                "";


            if (
                !order.cancelled &&
                cancellation.canCancel
            ) {

                cancelButton = `

                    <button
                        class="cancel-btn"
                        onclick="cancelOrder('${escapeHTML(order.id)}')">

                        Cancel Order

                    </button>

                `;

            }

            else if (
                !order.cancelled &&
                !cancellation.canCancel
            ) {

                cancelButton = `

                    <button
                        class="cancel-btn"
                        disabled>

                        Cancellation Locked

                    </button>

                `;

            }


            if (
                order.cancelled
            ) {

                cancelButton = `

                    <button
                        class="cancel-btn"
                        disabled>

                        Order Cancelled

                    </button>

                `;

            }


            const orderDiv =
                document.createElement(
                    "div"
                );


            orderDiv.className =
                "customer-order";


            orderDiv.innerHTML = `

                <div class="order-header">

                    <div class="order-number">

                        Order #${escapeHTML(order.id)}

                    </div>

                    <div class="status">

                        ${
                            order.cancelled
                            ? "Cancelled"
                            : escapeHTML(order.status)
                        }

                    </div>

                </div>


                <div class="order-info">

                    <strong>
                        Ordered:
                    </strong>

                    ${formatDate(order.createdAt)}

                    <br>


                    <strong>
                        Payment:
                    </strong>

                    ${escapeHTML(order.payment)}

                    <br>


                    <strong>
                        Pick Up Location:
                    </strong>

                    🏪
                    ${escapeHTML(order.pickupLocation)}

                    <br>


                    <strong>
                        Total:
                    </strong>

                    ₱${order.total.toFixed(2)}

                </div>


                <div class="order-items">

                    <strong>
                        Items:
                    </strong>

                    ${itemHTML}

                </div>


                <div class="cancel-info">

                    ${
                        order.cancelled

                        ? "This order has been cancelled."

                        : cancellation.canCancel

                            ? "Cancellation available for: " +
                              cancellation.remaining

                            : "The 24-hour cancellation period has ended."
                    }

                    <br>

                    ${cancelButton}

                </div>

            `;


            container.appendChild(
                orderDiv
            );

        }
    );
}


/* =====================================================
   CANCELLATION STATUS
   ===================================================== */

function getCancellationStatus(
    order
) {

    if (
        order.cancelled
    ) {

        return {

            canCancel: false,

            remaining: "Cancelled"

        };

    }


    const now =
        new Date();


    const deadline =
        new Date(
            order.cancellationDeadline
        );


    const difference =
        deadline.getTime() -
        now.getTime();


    if (
        difference <= 0
    ) {

        return {

            canCancel: false,

            remaining: "Expired"

        };

    }


    const hours =
        Math.floor(
            difference /
            (1000 * 60 * 60)
        );


    const minutes =
        Math.floor(

            (
                difference %
                (1000 * 60 * 60)
            )
            /
            (1000 * 60)

        );


    return {

        canCancel: true,

        remaining:
            hours +
            "h " +
            minutes +
            "m"

    };
}


/* =====================================================
   CANCEL ORDER
   ===================================================== */

function cancelOrder(
    orderId
) {

    const order =
        orders.find(
            function (item) {

                return item.id === orderId;

            }
        );


    if (!order) {

        return;
    }


    const cancellation =
        getCancellationStatus(
            order
        );


    if (
        !cancellation.canCancel
    ) {

        alert(
            "This order can no longer be cancelled."
        );

        displayCustomerOrders();

        return;
    }


    const confirmation =
        confirm(

            "Are you sure you want to cancel Order #" +
            order.id +
            "?"

        );


    if (!confirmation) {

        return;
    }


    order.cancelled =
        true;


    order.status =
        "Cancelled";


    saveOrders();


    displayCustomerOrders();

    displayAdminOrders();


    alert(

        "Order #" +
        order.id +
        " has been cancelled."

    );
}


/* =====================================================
   ADMIN DASHBOARD
   ===================================================== */

function openAdmin() {

    document
        .getElementById("admin-modal")
        .style.display =
        "flex";


    displayAdminOrders();
}


function closeAdmin() {

    document
        .getElementById("admin-modal")
        .style.display =
        "none";
}


/* =====================================================
   DISPLAY ADMIN ORDERS
   ===================================================== */

function displayAdminOrders() {

    const container =
        document.getElementById(
            "admin-orders"
        );


    const totalOrders =
        document.getElementById(
            "total-orders"
        );


    const pendingOrders =
        document.getElementById(
            "pending-orders"
        );


    const completedOrders =
        document.getElementById(
            "completed-orders"
        );


    totalOrders.textContent =
        orders.length;


    const pending =
        orders.filter(
            function (order) {

                return (

                    order.status === "Pending"

                    ||

                    order.status === "Confirmed"

                    ||

                    order.status === "Preparing"

                );

            }
        ).length;


    const completed =
        orders.filter(
            function (order) {

                return (
                    order.status === "Completed"
                );

            }
        ).length;


    pendingOrders.textContent =
        pending;


    completedOrders.textContent =
        completed;


    if (
        orders.length === 0
    ) {

        container.innerHTML = `

            <div class="no-admin-orders">

                No customer orders yet.

            </div>

        `;

        return;
    }


    container.innerHTML =
        "";


    const reversedOrders =
        [...orders].reverse();


    reversedOrders.forEach(
        function (order) {

            let itemHTML =
                "";


            order.items.forEach(
                function (item) {

                    let attachmentHTML =
                        "";


                    if (
                        item.isCustom &&
                        item.designData
                    ) {

                        if (
                            item.designMimeType &&
                            item.designMimeType.startsWith("image/")
                        ) {

                            attachmentHTML = `

                                <div class="attachment-box">

                                    🎨
                                    <strong>
                                        Design File:
                                    </strong>

                                    ${escapeHTML(item.designName)}

                                    <br>

                                    <img
                                        class="admin-design-image"
                                        src="${item.designData}"
                                        alt="Customer Design"
                                    >

                                    <br>

                                    <a
                                        class="design-link"
                                        href="${item.designData}"
                                        download="${escapeHTML(item.designName)}"
                                        target="_blank">

                                        📥 View / Download Design

                                    </a>

                                </div>

                            `;

                        }

                        else {

                            attachmentHTML = `

                                <div class="attachment-box">

                                    📄
                                    <strong>
                                        PDF Design:
                                    </strong>

                                    ${escapeHTML(item.designName)}

                                    <br>

                                    <a
                                        class="design-link"
                                        href="${item.designData}"
                                        download="${escapeHTML(item.designName)}"
                                        target="_blank">

                                        📥 View / Download PDF

                                    </a>

                                </div>

                            `;

                        }

                    }


                    itemHTML += `

                        <div>

                            •
                            ${escapeHTML(item.name)}

                            -

                            ₱${item.price.toFixed(2)}

                            ${attachmentHTML}

                        </div>

                    `;

                }
            );


            const orderDiv =
                document.createElement(
                    "div"
                );


            orderDiv.className =
                "admin-order";


            orderDiv.innerHTML = `

                <div class="admin-order-header">

                    <strong>

                        Order #${escapeHTML(order.id)}

                    </strong>


                    <select
                        onchange="
                            changeOrderStatus(
                                '${escapeHTML(order.id)}',
                                this.value
                            )
                        ">

                        <option
                            value="Pending"
                            ${
                                order.status === "Pending"
                                ? "selected"
                                : ""
                            }>

                            Pending

                        </option>


                        <option
                            value="Confirmed"
                            ${
                                order.status === "Confirmed"
                                ? "selected"
                                : ""
                            }>

                            Confirmed

                        </option>


                        <option
                            value="Preparing"
                            ${
                                order.status === "Preparing"
                                ? "selected"
                                : ""
                            }>

                            Preparing

                        </option>


                        <option
                            value="Completed"
                            ${
                                order.status === "Completed"
                                ? "selected"
                                : ""
                            }>

                            Completed

                        </option>

                    </select>

                </div>


                <strong>
                    Customer:
                </strong>

                ${escapeHTML(order.customerName)}

                <br>


                <strong>
                    Contact:
                </strong>

                ${escapeHTML(order.contact)}

                <br>


                <strong>
                    Pick Up Location:
                </strong>

                🏪
                ${escapeHTML(order.pickupLocation)}

                <br>


                <strong>
                    Payment:
                </strong>

                ${escapeHTML(order.payment)}


                <div class="admin-order-items">

                    <strong>
                        Items:
                    </strong>

                    ${itemHTML}

                </div>


                <strong>
                    Total:
                </strong>

                ₱${order.total.toFixed(2)}

                <br>
                <br>


                <strong>
                    Ordered:
                </strong>

                ${formatDate(order.createdAt)}

                <br>


                <strong>
                    Cancellation Deadline:
                </strong>

                ${formatDate(order.cancellationDeadline)}

                <br>
                <br>


                <strong>
                    Customer Status:
                </strong>

                ${
                    order.cancelled
                    ? "❌ Cancelled"
                    : "🟢 Active"
                }

            `;


            container.appendChild(
                orderDiv
            );

        }
    );
}


/* =====================================================
   CHANGE ORDER STATUS
   ===================================================== */

function changeOrderStatus(
    orderId,
    newStatus
) {

    const order =
        orders.find(
            function (item) {

                return item.id === orderId;

            }
        );


    if (!order) {

        return;
    }


    if (
        order.cancelled
    ) {

        alert(
            "Cancelled orders cannot be updated."
        );

        displayAdminOrders();

        return;
    }


    order.status =
        newStatus;


    saveOrders();


    displayCustomerOrders();

    displayAdminOrders();


    alert(

        "Order #" +
        order.id +
        " is now " +
        newStatus +
        "."

    );
}


/* =====================================================
   FORMAT DATE
   ===================================================== */

function formatDate(
    dateString
) {

    const date =
        new Date(
            dateString
        );


    return date.toLocaleString(

        "en-PH",

        {

            year: "numeric",

            month: "long",

            day: "numeric",

            hour: "numeric",

            minute: "2-digit"

        }

    );
}


/* =====================================================
   SCROLL TO PRODUCTS
   ===================================================== */

function scrollToProducts() {

    document
        .getElementById("products")
        .scrollIntoView({

            behavior: "smooth"

        });
}


/* =====================================================
   CLOSE MODALS WHEN CLICKING OUTSIDE
   ===================================================== */

window.addEventListener(
    "click",
    function (event) {

        const cartModal =
            document.getElementById(
                "cart-modal"
            );


        const checkoutModal =
            document.getElementById(
                "checkout-modal"
            );


        const adminModal =
            document.getElementById(
                "admin-modal"
            );


        const pinPreviewModal =
            document.getElementById(
                "pin-preview-modal"
            );


        if (
            event.target === cartModal
        ) {

            closeCart();

        }


        if (
            event.target === checkoutModal
        ) {

            closeCheckout();

        }


        if (
            event.target === adminModal
        ) {

            closeAdmin();

        }


        if (
            event.target === pinPreviewModal
        ) {

            closePinPreview();

        }

    }
);


/* =====================================================
   REFRESH ORDER STATUS
   ===================================================== */

setInterval(
    function () {

        displayCustomerOrders();

        displayAdminOrders();

    },
    60000
);


/* =====================================================
   ESCAPE HTML
   ===================================================== */

function escapeHTML(
    value
) {

    if (
        value === undefined ||
        value === null
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


/* =====================================================
   INITIALIZE
   ===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /* Load saved orders */

        orders =
            JSON.parse(
                localStorage.getItem(
                    "pinMarketOrders"
                )
            ) || [];


        /* Update cart */

        updateCart();


        /* Display saved customer orders */

        displayCustomerOrders();


        /* Display saved owner orders */

        displayAdminOrders();

    }
);