;(function () {
    document.querySelectorAll("[data-choose]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.getElementById("p").value = button.dataset.choose
        })
    })
})()
