# Image Text Editor

A simple web-based image editor that allows you to upload an image and add text overlays. You can drag and drop text from a sidebar onto the image, move the text around, customize its color and size, and save the final image.

## How to Use

1.  Open the `index.html` file in your web browser.
2.  Click on the "Upload Image" button to select an image from your computer.
3.  Use the sidebar to manage your text snippets:
    *   Add new text snippets using the input field and the "Add" button.
    *   Drag text from the sidebar and drop it onto the image.
    *   Delete text snippets from the sidebar by clicking the '✖' icon.
    *   Clear all text snippets from the sidebar using the "Clear Sidebar" button.
4.  Select a text on the canvas by clicking on it.
5.  Once a text is selected, you can:
    *   Move it by dragging it.
    *   Change its color using the color picker.
    *   Change its font size using the font size input.
    *   Delete it using the "Delete Selected" button.
    *   Double-click to delete it.
6.  Use the toolbar buttons for other actions:
    *   "Clear Canvas": Removes all text from the image.
    *   "Save Image": Saves the image with the text overlays. The image will be saved with the original filename and a "-with-text.png" suffix.

## Features

*   Upload an image to the canvas.
*   Add custom text snippets to a sidebar.
*   Drag and drop text from the sidebar onto the image.
*   Move, resize, and re-color text on the canvas.
*   Delete individual text elements or clear the entire canvas.
*   Save the edited image to your computer.
*   Persistent sidebar text and canvas content using local storage.