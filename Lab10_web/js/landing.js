// проверка формы обратной связи средствами Bootstrap:
// при отправке невалидной формы поля подсвечиваются, сообщения invalid-feedback показываются
document.querySelectorAll('.needs-validation').forEach(function (form) {
    form.addEventListener('submit', function (event) {
        if (!form.checkValidity()) {
            event.preventDefault();
            event.stopPropagation();
        }
        form.classList.add('was-validated');
    });
});
