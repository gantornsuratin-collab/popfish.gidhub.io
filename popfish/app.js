var point = 0;
var resetTimer = null;
var normalImage = 'Gemini_Generated_Image_cc5ee8b8f9785a61.png';
var clickedImage = 'Gemini_Generated_Image_643c57f5c82a920e.png';

function pop() {
    point += 1;
    document.getElementById('point').textContent = point;

    var image = document.getElementById('pic');
    image.src = clickedImage;

    if (resetTimer !== null) {
        clearTimeout(resetTimer);
    }

    resetTimer = setTimeout(function () {
        image.src = normalImage;
        resetTimer = null;
    }, 100);
}

function change_pic() {
    document.getElementById('pic').src = normalImage;
}