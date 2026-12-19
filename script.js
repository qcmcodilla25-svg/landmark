// Puerto Princesa Tourist Map
// IT012 - Interactive map using functions and events

// list of tourist places (coordinates are approximate)
var places = [
  {id: "ur", name: "Puerto Princesa Underground River", category: "Nature", lat: 10.166, lng: 118.921, color: "#0b7a75",
   description: "Part of Puerto Princesa Subterranean River National Park, this protected site is known for its limestone karst scenery and underground river. Visitors travel by boat into the cave, where guides point out rock formations and explain the ecosystem.",
   tip: "Arrange the required permit and boat tour ahead of time, especially during busy seasons. Check weather and local tour updates before traveling, and follow your guide's instructions inside the cave."},
  {id: "hb", name: "Honda Bay Island Hopping", category: "Beach", lat: 9.98, lng: 118.85, color: "#1a7fc4",
   description: "Honda Bay is a coastal area known for island-hopping trips, clear water, and opportunities to swim or snorkel. Boat itineraries and island stops can vary with sea conditions and local arrangements.",
   tip: "Confirm the boat schedule and stops with a local tour operator before setting out. Bring sun protection, drinking water, and cash for any local fees; wear a life jacket when required."},
  {id: "bh", name: "Baker's Hill", category: "Leisure", lat: 9.81, lng: 118.71, color: "#c2185b",
   description: "Baker's Hill is a landscaped leisure stop with gardens, decorative displays, and a bakery selling local pastries and other baked goods. It is a relaxed place to stroll, take photos, or pick up snacks.",
   tip: "Check opening hours before traveling and allow time to explore the grounds. It can be busier around meal times and holidays, so consider visiting outside peak periods."},
  {id: "pc", name: "Plaza Cuartel", category: "Heritage", lat: 9.7419, lng: 118.7351, color: "#8a5a00",
   description: "This historic city park preserves the remains of a Spanish-era military structure and commemorates the prisoners of war who died here during World War II. Interpretive displays help visitors learn about the site's history.",
   tip: "Take time to read the memorial information and be respectful while visiting. The site is mostly outdoors, so bring water and sun protection; check locally for current access hours."},
  {id: "cat", name: "Immaculate Conception Cathedral", category: "Heritage", lat: 9.7395, lng: 118.7357, color: "#8a5a00",
   description: "A prominent Catholic cathedral in central Puerto Princesa, recognized for its blue-and-white exterior and long history as a place of worship. Its location makes it a convenient stop when exploring nearby city landmarks.",
   tip: "Dress respectfully and keep noise low, especially during services. If you plan to attend Mass, check the current schedule; the cathedral is close to Plaza Cuartel."},
  {id: "ff", name: "Iwahig Firefly Watching", category: "Nature", lat: 9.72, lng: 118.69, color: "#0b7a75",
   description: "A guided evening boat trip along the Iwahig River offers a chance to see fireflies among the mangroves. The experience depends on natural conditions, so sightings and brightness can vary from night to night.",
   tip: "Book with a local operator and confirm the trip is running, especially in rainy or windy weather. Bring a light layer, listen to your guide, and avoid flash photography or shining lights at the fireflies."}
];

// Paths to the photos in the images folder.
var images = {
  ur: "images/Puerto-Princesa_Subterranean_River_National_Park-112012 (1).jpg",
  hb: "images/Honda-Bay-Puerto-Princesa-Palawan-1024x683.jpeg.webp",
  bh: "images/bakers hill1.avif",
  pc: "images/main-entrance-to-plaza.jpg",
  cat: "images/Immaculate_Concepcion_Cathedral_PPC_(Rizal_Avenue,_Puerto_Princesa,_Palawan;_08-03-2023).jpg",
  ff: "images/iwahig.jpg"
};

// get the html elements
var svg = document.getElementById("mapSvg");
var pinLayer = document.getElementById("pinLayer");
var dropLayer = document.getElementById("dropLayer");

// variables for the view of the map
var vbX = 0;
var vbY = 0;
var vbW = 640;
var vbH = 960;

// variables for dragging
var dragging = false;
var moved = false;
var lastX = 0;
var lastY = 0;

var selectedId = "";
var expandedPlaceId = "";

// ---------- FUNCTIONS ----------

// change longitude to x position on the map
function lngToX(lng) {
  return (lng - 118.6) * 1600;
}

// change latitude to y position on the map
function latToY(lat) {
  return (10.25 - lat) * 1600;
}

// change x and y back to latitude and longitude
function xyToLat(y) {
  return 10.25 - y / 1600;
}
function xyToLng(x) {
  return 118.6 + x / 1600;
}

// find a place using its id
function findPlace(id) {
  for (var i = 0; i < places.length; i++) {
    if (places[i].id == id) {
      return places[i];
    }
  }
  return null;
}

// get the places that match the search and category
function getFilteredPlaces() {
  var text = document.getElementById("searchBox").value.toLowerCase();
  var cat = document.getElementById("categoryFilter").value;
  var result = [];

  for (var i = 0; i < places.length; i++) {
    var p = places[i];
    var matchText = p.name.toLowerCase().indexOf(text) != -1;
    var matchCat = (cat == "All" || p.category == cat);
    if (matchText && matchCat) {
      result.push(p);
    }
  }
  return result;
}

// update the view of the map
function updateView() {
  var rect = svg.getBoundingClientRect();
  vbH = vbW * rect.height / rect.width;
  svg.setAttribute("viewBox", vbX + " " + vbY + " " + vbW + " " + vbH);
  showPins();
}

// fit the tourist spots with a small margin around them
function fitMap() {
  var rect = svg.getBoundingClientRect();
  var minX = Infinity;
  var maxX = -Infinity;
  var minY = Infinity;
  var maxY = -Infinity;

  for (var i = 0; i < places.length; i++) {
    var x = lngToX(places[i].lng);
    var y = latToY(places[i].lat);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  var padding = 70;
  var boundsW = maxX - minX + padding * 2;
  var boundsH = maxY - minY + padding * 2;
  var aspect = rect.width / rect.height;
  vbH = Math.max(boundsH, boundsW / aspect);
  vbW = vbH * aspect;
  vbX = (minX + maxX - vbW) / 2;
  vbY = (minY + maxY - vbH) / 2;
  updateView();
}

// move the map to a place and zoom
function goTo(x, y, w) {
  var rect = svg.getBoundingClientRect();
  vbW = w;
  vbH = vbW * rect.height / rect.width;
  vbX = x - vbW / 2;
  vbY = y - vbH / 2;
  updateView();
}

// zoom in or out (factor less than 1 = zoom in)
function zoom(factor) {
  var rect = svg.getBoundingClientRect();
  var centerX = vbX + vbW / 2;
  var centerY = vbY + vbH / 2;

  vbW = vbW * factor;
  if (vbW < 40) { vbW = 40; }
  if (vbW > 4000) { vbW = 4000; }

  vbH = vbW * rect.height / rect.width;
  vbX = centerX - vbW / 2;
  vbY = centerY - vbH / 2;
  updateView();
}

// make one pin on the map
function makePin(p, scale) {
  var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  var x = lngToX(p.lng);
  var y = latToY(p.lat);
  if (p.id == "pc") {
    x -= 8 * scale;
    y -= 8 * scale;
  } else if (p.id == "cat") {
    x += 8 * scale;
    y += 6 * scale;
  }
  g.setAttribute("transform", "translate(" + x + " " + y + ")");
  g.style.cursor = "pointer";

  var size = 9 * scale;
  if (p.id == selectedId) {
    size = 13 * scale;
  }

  var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  circle.setAttribute("r", size);
  circle.setAttribute("fill", p.color);
  circle.setAttribute("stroke", "white");
  circle.setAttribute("stroke-width", 2 * scale);

  var labelX = 14 * scale;
  var labelY = 4 * scale;
  var textAnchor = "start";
  if (p.id == "pc") {
    labelY = -8 * scale;
  } else if (p.id == "cat") {
    labelX = -14 * scale;
    labelY = 4 * scale;
    textAnchor = "end";
  } else if (p.id == "ff") {
    labelY = 16 * scale;
  }

  var label = document.createElementNS("http://www.w3.org/2000/svg", "text");
  label.setAttribute("x", labelX);
  label.setAttribute("y", labelY);
  label.setAttribute("text-anchor", textAnchor);
  label.setAttribute("font-size", 12 * scale);
  label.setAttribute("font-weight", "bold");
  label.textContent = p.name;

  g.appendChild(circle);
  g.appendChild(label);

  // click event on the pin
  g.addEventListener("click", function (e) {
    e.stopPropagation();
    showInfo(p.id);
    goTo(lngToX(p.lng), latToY(p.lat), 160);
  });

  return g;
}

// show all pins
function showPins() {
  var scale = vbW / svg.getBoundingClientRect().width;
  pinLayer.innerHTML = "";
  var list = getFilteredPlaces();
  for (var i = 0; i < list.length; i++) {
    pinLayer.appendChild(makePin(list[i], scale));
  }
}

// show the list of places in the sidebar
function showList() {
  var box = document.getElementById("placeList");
  box.innerHTML = "";
  var list = getFilteredPlaces();

  if (list.length == 0) {
    box.innerHTML = "<p>No place found.</p>";
  }

  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    var isExpanded = p.id == expandedPlaceId;
    var div = document.createElement("div");
    div.className = isExpanded ? "placeItem isExpanded" : "placeItem";
    div.setAttribute("data-id", p.id);

    var toggle = document.createElement("button");
    toggle.className = "placeToggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", isExpanded ? "true" : "false");

    var heading = document.createElement("span");
    heading.className = "placeHeading";

    var name = document.createElement("span");
    name.className = "placeName";
    name.textContent = p.name;

    var category = document.createElement("small");
    category.className = "placeCategory";
    category.textContent = p.category;

    var indicator = document.createElement("span");
    indicator.className = "placeToggleIcon";
    indicator.textContent = isExpanded ? "-" : "+";

    heading.appendChild(name);
    heading.appendChild(category);
    toggle.appendChild(heading);
    toggle.appendChild(indicator);
    div.appendChild(toggle);

    if (isExpanded) {
      var details = document.createElement("div");
      details.className = "placeDetails";

      if (images[p.id]) {
        var image = document.createElement("img");
        image.src = images[p.id];
        image.alt = p.name;
        image.addEventListener("error", function () {
          this.remove();
        });
        details.appendChild(image);
      }

      var description = document.createElement("p");
      description.className = "placeDescription";
      description.textContent = p.description;

      var location = document.createElement("small");
      location.className = "placeLocation";
      location.textContent = "Location: " + p.lat + " N, " + p.lng + " E";

      var tip = document.createElement("p");
      tip.className = "placeTip";
      tip.textContent = "Tip: " + p.tip;

      details.appendChild(description);
      details.appendChild(location);
      details.appendChild(tip);
      div.appendChild(details);
    }

    toggle.addEventListener("click", function () {
      var id = this.parentElement.getAttribute("data-id");
      var place = findPlace(id);
      if (expandedPlaceId == id) {
        expandedPlaceId = "";
        selectedId = "";
        showList();
        showPins();
        return;
      }
      showInfo(id);
      goTo(lngToX(place.lng), latToY(place.lat), 160);
    });

    box.appendChild(div);
  }
}

// expand the selected place details in the list
function showInfo(id) {
  selectedId = id;
  expandedPlaceId = id;
  showList();
  showPins();
}

// go back to the first view
function resetMap() {
  selectedId = "";
  expandedPlaceId = "";
  fitMap();
  showList();
}

// ---------- EVENTS ----------

// search box
document.getElementById("searchBox").addEventListener("input", function () {
  showList();
  showPins();
});

// category filter
document.getElementById("categoryFilter").addEventListener("change", function () {
  showList();
  showPins();
});

// buttons
document.getElementById("zoomInBtn").addEventListener("click", function () { zoom(0.6); });
document.getElementById("zoomOutBtn").addEventListener("click", function () { zoom(1.6); });
document.getElementById("resetBtn").addEventListener("click", resetMap);

// mouse wheel to zoom
svg.addEventListener("wheel", function (e) {
  e.preventDefault();
  if (e.deltaY < 0) {
    zoom(0.8);
  } else {
    zoom(1.25);
  }
});

// drag the map
svg.addEventListener("pointerdown", function (e) {
  dragging = true;
  moved = false;
  lastX = e.clientX;
  lastY = e.clientY;
});

svg.addEventListener("pointermove", function (e) {
  var rect = svg.getBoundingClientRect();
  var ratio = vbW / rect.width;

  // show the coordinates of the mouse
  var mapX = vbX + (e.clientX - rect.left) * ratio;
  var mapY = vbY + (e.clientY - rect.top) * ratio;
  document.getElementById("coordBox").innerHTML =
    xyToLat(mapY).toFixed(4) + " N, " + xyToLng(mapX).toFixed(4) + " E";

  if (dragging) {
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) {
      moved = true;
    }
    vbX = vbX - dx * ratio;
    vbY = vbY - dy * ratio;
    lastX = e.clientX;
    lastY = e.clientY;
    updateView();
  }
});

svg.addEventListener("pointerup", function () {
  dragging = false;
});

svg.addEventListener("pointercancel", function () {
  dragging = false;
});

svg.addEventListener("pointerleave", function () {
  dragging = false;
});

// click on an empty part of the map to drop a red pin
svg.addEventListener("click", function (e) {
  if (moved) {
    return;
  }
  var rect = svg.getBoundingClientRect();
  var ratio = vbW / rect.width;
  var x = vbX + (e.clientX - rect.left) * ratio;
  var y = vbY + (e.clientY - rect.top) * ratio;

  dropLayer.innerHTML = "<circle cx='" + x + "' cy='" + y + "' r='" + (6 * ratio) + "' fill='red' stroke='white'></circle>" +
    "<text x='" + (x + 10 * ratio) + "' y='" + (y + 4 * ratio) + "' font-size='" + (12 * ratio) + "'>" +
    xyToLat(y).toFixed(3) + ", " + xyToLng(x).toFixed(3) + "</text>";
});

// when the window size changes
window.addEventListener("resize", fitMap);

// ---------- START ----------
showList();
fitMap();