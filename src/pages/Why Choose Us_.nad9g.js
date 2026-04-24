// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    // Write your JavaScript here

    // To select an element by ID use: $w('#elementID')

    // Click 'Preview' to run your code

    $w('#box19').onMouseIn(() => {
        $w('#image1').show();
    });

    $w('#box19').onMouseOut(() => {
        $w('#image1').hide();
    });
});
