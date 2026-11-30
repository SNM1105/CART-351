/* PLEASE DO NOT CHANGE THIS FRAMEWORK ....
the get requests are all implemented and working ... 
so there is no need to alter ANY of the existing code: 
rather you just ADD your own ... */

window.onload = function () {
  document.querySelector("#queryChoice").selectedIndex = 0;
  //create once :)
  let description = document.querySelector("#Ex4_title");
  //array to hold the dataPoints
  let dataPoints = [];

  // /**** GeT THE DATA initially :: default view *******/
  // /*** no need to change this one  **/
  runQueryDefault("onload");

  /***** Get the data from drop down selection ****/
  let querySelectDropDown = document.querySelector("#queryChoice");

  querySelectDropDown.onchange = function () {
    console.log(this.value);
    let copyVal = this.value;
    console.log(copyVal);
    runQuery(copyVal);
  };

  /******************* RUN QUERY***************************  */
  async function runQuery(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);

      //reset the
      document.querySelector("#childOne").innerHTML = "";
      description.textContent = "";
      document.querySelector("#parent-wrapper").style.background =
        "rgba(51,102,255,.2)";

      switch (queryPath) {
        case "default": {
          displayAsDefault(resJSON);
          break;
        }
        case "one": {
          //sabine done
          displayInCirclularPattern(resJSON);
          break;
        }
        case "two": {
          //sabine done
          displayByGroups(resJSON, "weather", "eventName");
          break;
        }
        /***** TO DO FOR EXERCISE 4 *************************
         ** 1: Once you have implemented the mongodb query in server.py,
         ** you will receive it from the get request (THE FETCH HAS ALREADY BEEN IMPLEMENTED:: SEE ABOVE) 
         ** and will automatically will enter into the correct select case
         **  - based on the value that the user chose from the drop down list...)
         ** You need to design and call a custom display function FOR EACH query that you construct ...
         ** 4 queries - I want 4 UNIQUE display functions - you can use the ones I created
         ** as inspiration ONLY - DO NOT just copy and change colors ... experiment, explore, change ...
         ** you can create your own custom objects - but NO images, video or sound... (will get 0).
         ** bonus: if your visualizations(s) are interactive or animate.
         ****/
        case "three": {
          console.log("three")
          // TODO
          displayMoodGarden(resJSON);
          break;
        }
        case "four": {
          console.log("four")
          // TODO
          displayEventSkyline(resJSON);
          break;
        }

        case "five": {
          console.log("five")
          // TODO
          displayTwoDayWaves(resJSON);
          break;
        }
        case "six": {
          console.log("six")
          // TODO
          displayEmotionalWeather(resJSON);
          break;
        }
        default: {
          console.log("default case");
          break;
        }
      } //switch
    } catch (err) {
      console.log(err);
    }
  }
  //will make a get request for the data ...

  /******************* RUN DEFAULT QUERY***************************  */
  async function runQueryDefault(queryPath) {
    // // //build the url -end point
    const url = `/${queryPath}`;
    try {
      let res = await fetch(url);
      let resJSON = await res.json();
      console.log(resJSON);
      displayAsDefault(resJSON);
    } catch (err) {
      console.log(err);
    }
  }
  /*******************DISPLAY AS GROUP****************************/

  function displayByGroups(resultObj, propOne, propTwo) {
    dataPoints = [];
    let finalHeight = 0;
    //order by WEATHER and Have the event names as the color  ....

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(51, 153, 102,1)";
    description.textContent = "BY WEATHER AND ALSO HAVE EVENT NAMES {COLOR}";
    description.style.color = "rgb(179, 230, 204)";

    let coloredEvents = {};
    let resultSet = resultObj.results;

    //reget
    let possibleEvents = resultObj.events;
    let possibleColors = [
      "rgb(198, 236, 217)",
      "rgb(179, 230, 204)",
      "rgb(159, 223, 190)",
      "rgb(140, 217, 177)",
      "rgb(121, 210, 164)",
      "rgb(102, 204, 151)",
      "rgb(83, 198, 138)",
      "rgb(64, 191, 125)",
      "rgb(255, 204, 179)",
      "rgb(255, 170, 128)",
      "rgb(255, 153, 102)",
      "rgb(255, 136, 77)",
      "rgb(255, 119, 51)",
      "rgb(255, 102, 26)",
      "rgb(255, 85, 0)",
      "rgb(230, 77, 0)",
      "rgb(204, 68, 0)",
    ];

    for (let i = 0; i < possibleColors.length; i++) {
      coloredEvents[possibleEvents[i]] = possibleColors[i];
    }

    let offsetX = 20;
    let offsetY = 150;
    // find the weather of the first one ...
    let currentGroup = resultSet[0][propOne];
    console.log(currentGroup);
    let xPos = offsetX;
    let yPos = offsetY;

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the EVENT ...
          coloredEvents[resultSet[i].event_name],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );

      /** check if we have changed group ***/
      if (resultSet[i][propOne] !== currentGroup) {
        //update
        currentGroup = resultSet[i][propOne];
        offsetX += 150;
        offsetY = 150;
        xPos = offsetX;
        yPos = offsetY;
      }
      // if not just keep on....
      else {
        if (i % 10 === 0 && i !== 0) {
          xPos = offsetX;
          yPos = yPos + 15;
        } else {
          xPos = xPos + 15;
        }
      } //end outer else

      dataPoints[i].update(xPos, yPos);
      finalHeight = yPos;
    } //for

    document.querySelector("#childOne").style.height = `${finalHeight + 20}px`;
  } //function

  /*****************DISPLAY IN CIRCUlAR PATTERN:: <ONE>******************************/
  function displayInCirclularPattern(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    //for circle drawing
    let angle = 0;
    let centerX = window.innerWidth / 2;
    let centerY = 350;

    let scalar = 300;
    let yHeight = Math.cos(angle) * scalar + centerY;

    let resultSet = resultOBj.results;
    let coloredMoods = {};

    let possibleMoods = resultOBj.moods;
    let possibleColors = [
      "rgba(0, 64, 255,.5)",
      "rgba(26, 83, 255,.5)",
      "rgba(51, 102, 255,.7)",
      "rgba(51, 102, 255,.4)",
      "rgba(77, 121,255,.6)",
      "rgba(102, 140, 255,.6)",
      "rgba(128, 159, 255,.4)",
      "rgba(153, 179, 255,.3)",
      "rgba(179, 198, 255,.6)",
      "rgba(204, 217, 255,.4)",
    ];

    for (let i = 0; i < possibleMoods.length; i++) {
      coloredMoods[possibleMoods[i]] = possibleColors[i];
    }

    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(0, 26, 102,1)";
    description.textContent = "BY AFTER MOOD";
    description.style.color = "rgba(0, 64, 255,.5)";

    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].event_name,
          //map to the day ...
          coloredMoods[resultSet[i].after_mood],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point_two"
        )
      );
      /*** circle drawing ***/
      xPos = Math.sin(angle) * scalar + centerX;
      yPos = Math.cos(angle) * scalar + centerY;
      angle += 0.13;

      if (angle > 2 * Math.PI) {
        angle = 0;
        scalar -= 20;
      }
      dataPoints[i].update(xPos, yPos);
    } //for

    document.querySelector("#childOne").style.height = `${yHeight}px`;
  } //function

  /*****************DISPLAY AS DEFAULT GRID :: AT ONLOAD ******************************/
  function displayAsDefault(resultOBj) {
    //reset
    dataPoints = [];
    let xPos = 0;
    let yPos = 0;
    const NUM_COLS = 50;
    const CELL_SIZE = 20;
    let coloredDays = {};
    let resultSet = resultOBj.results;
    possibleDays = resultOBj.days;
    /*
  1: get the array of days (the second entry in the resultOBj)
  2: for each possible day (7)  - create a key value pair -> day: color and put in the
  coloredDays object
  */
    console.log(possibleDays);
    let possibleColors = [
      "rgb(255, 102, 153)",
      "rgb(255, 77, 136)",
      "rgb(255, 51, 119)",
      "rgb(255, 26, 102)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
      "rgb(255, 0, 85)",
    ];

    for (let i = 0; i < possibleDays.length; i++) {
      coloredDays[possibleDays[i]] = possibleColors[i];
    }
/* for through each result
1: create a new MyDataPoint object and pass the properties from the db result entry to the object constructor
2: set the color using the coloredDays object associated with the resultSet[i].day
3:  put into the dataPoints array.
**/
    //set background of parent ... for fun ..
    document.querySelector("#parent-wrapper").style.background =
      "rgba(255,0,0,.4)";
    description.textContent = "DEfAULT CASE";
    description.style.color = "rgb(255, 0, 85)";

    //last  element is the helper array...
    for (let i = 0; i < resultSet.length - 1; i++) {
      dataPoints.push(
        new myDataPoint(
          resultSet[i].dataId,
          resultSet[i].day,
          resultSet[i].weather,
          resultSet[i].start_mood,
          resultSet[i].after_mood,
          resultSet[i].after_mood_strength,
          resultSet[i].event_affect_strength,
          resultSet[i].evnet_name,
          //map to the day ...
          coloredDays[resultSet[i].day],
          //last parameter is where should this go...
          document.querySelector("#childOne"),
          //which css style///
          "point"
        )
      );

      /** this code is rather brittle - but does the job for now .. draw a grid of data points ..
//*** drawing a grid ****/
      if (i % NUM_COLS === 0) {
        //reset x and inc y (go to next row)
        xPos = 0;
        yPos += CELL_SIZE;
      } else {
        //just move along in the column
        xPos += CELL_SIZE;
      }
      //update the position of the data point...
      dataPoints[i].update(xPos, yPos);
    } //for
    document.querySelector("#childOne").style.height = `${yPos + CELL_SIZE}px`;
  } //function

  /***********************************************/

  // Mood Garden
  function displayMoodGarden(resultObj) {
  let results = resultObj.results;
  let container = document.querySelector("#childOne");

  document.querySelector("#parent-wrapper").style.background =
    "#10271e";

  description.textContent = "POSITIVE MOOD GARDEN";
  description.style.color = "#d7f9df";

  let moodColors = {
    happy: "#facc15",
    neutral: "#94a3b8",
    calm: "#60a5fa",
    serene: "#c084fc",
    well: "#4ade80"
  };

  let width = container.clientWidth - 110;
  let columns = Math.max(1, Math.floor(width / 32));
  let height = Math.ceil(results.length / columns) * 32 + 80;

  container.style.height = height + "px";

  results.forEach((entry, i) => {
    let bubble = document.createElement("div");

    let size = 6 + entry.after_mood_strength * 2;

    let x = (i % columns) * 32 + Math.random() * 6;
    let y = Math.floor(i / columns) * 32 + Math.random() * 6;

    bubble.style.position = "absolute";
    bubble.style.left = x + "px";
    bubble.style.top = y + "px";
    bubble.style.width = size + "px";
    bubble.style.height = size + "px";
    bubble.style.borderRadius = "50%";
    bubble.style.background = moodColors[entry.after_mood];
    bubble.style.opacity = "0.8";
    bubble.style.cursor = "pointer";

    bubble.title =
      "Event: " + entry.event_name +
      "\nMood: " + entry.after_mood +
      "\nStrength: " + entry.after_mood_strength +
      "\nWeather: " + entry.weather +
      "\nDay: " + entry.day;

    bubble.onmouseenter = function () {
      bubble.style.transform = "scale(1.8)";
      bubble.style.opacity = "1";
      bubble.style.zIndex = "10";
    };

    bubble.onmouseleave = function () {
      bubble.style.transform = "scale(1)";
      bubble.style.opacity = "0.8";
      bubble.style.zIndex = "1";
    };

    bubble.style.transition = "transform 0.2s";

    container.appendChild(bubble);

    bubble.animate(
      [
        { opacity: 0, transform: "scale(0)" },
        { opacity: 0.8, transform: "scale(1)" }
      ],
      {
        duration: 500,
        delay: i * 3
      }
    );
  });

  let legend = document.createElement("div");
  legend.style.position = "absolute";
  legend.style.bottom = "15px";
  legend.style.display = "flex";
  legend.style.flexWrap = "wrap";
  legend.style.gap = "20px";

  for (let mood in moodColors) {
    let label = document.createElement("span");
    label.style.color = moodColors[mood];
    label.textContent = "● " + mood;
    legend.appendChild(label);
  }

  container.appendChild(legend);
}

// Event Skyline
function displayEventSkyline(resultObj) {
  let results = resultObj.results;
  let container = document.querySelector("#childOne");

  document.querySelector("#parent-wrapper").style.background =
    "#101827";

  description.textContent = "EVENT SKYLINE";
  description.style.color = "#ffffff";

  let groups = {};

  results.forEach(entry => {
    if (!groups[entry.event_name]) {
      groups[entry.event_name] = [];
    }

    groups[entry.event_name].push(entry);
  });

  let colors = [
    "#38bdf8", "#a78bfa", "#f59e0b",
    "#2dd4bf", "#f472b6", "#818cf8",
    "#4ade80", "#fb7185"
  ];

  let skyline = document.createElement("div");

  skyline.style.display = "flex";
  skyline.style.alignItems = "flex-end";
  skyline.style.justifyContent = "center";
  skyline.style.gap = "12px";
  skyline.style.padding = "15px";
  skyline.style.width = "100%";
  skyline.style.boxSizing = "border-box";
  skyline.style.overflowX = "auto";

  container.appendChild(skyline);

  Object.entries(groups).forEach(([event, entries], index) => {

    let building = document.createElement("div");

    building.style.display = "flex";
    building.style.flexDirection = "column";
    building.style.alignItems = "center";
    building.style.flex = "1 1 0";
    building.style.minWidth = "0px";
    building.style.maxWidth = "40px";

    let color = colors[index % colors.length];

    let count = document.createElement("div");

    count.textContent = entries.length;
    count.style.color = "#ffffff";
    count.style.marginBottom = "10px";

    building.appendChild(count);

    entries.forEach((entry, i) => {

      let floor = document.createElement("div");

      floor.style.width = "100%";
      floor.style.height = "1.5px";
      floor.style.marginBottom = "2px";
      floor.style.background = color;
      floor.style.borderRadius = "2px";
      floor.style.cursor = "pointer";

      let opacity = 0.2 + entry.event_affect_strength * 0.08;

      floor.style.opacity = opacity;

      floor.title =
        "Event: " + entry.event_name +
        "\nAffect strength: " + entry.event_affect_strength +
        "\nStarting mood: " + entry.start_mood +
        "\nAfter mood: " + entry.after_mood +
        "\nWeather: " + entry.weather +
        "\nDay: " + entry.day;

      floor.style.transition = "transform 0.2s";

      floor.onmouseenter = function () {
        floor.style.transform = "scale(1.3)";
        floor.style.opacity = "1";
      };

      floor.onmouseleave = function () {
        floor.style.transform = "scale(1)";
        floor.style.opacity = opacity;
      };

      building.appendChild(floor);
    });

    let label = document.createElement("div");

    label.textContent = event;
    label.style.color = color;
    label.style.fontSize = "12px";
    label.style.marginTop = "12px";
    label.style.writingMode = "vertical-rl";
    label.style.height = "140px";

    building.appendChild(label);
    skyline.appendChild(building);

    building.animate(
      [
        { transform: "scaleY(0)", opacity: 0 },
        { transform: "scaleY(1)", opacity: 1 }
      ],
      {
        duration: 900,
        delay: index * 80,
        easing: "ease-out"
      }
    );

    building.style.transformOrigin = "bottom";
  });

  container.style.height = skyline.offsetHeight + 50 + "px";
}

// two day waves
function displayTwoDayWaves(resultObj) {
  let results = resultObj.results;
  let container = document.querySelector("#childOne");

  document.querySelector("#parent-wrapper").style.background =
    "#101827";

  description.textContent = "TWO-DAY WAVES";
  description.style.color = "#ffffff";

  let svg = document.createElementNS(
    "http://www.w3.org/2000/svg", "svg"
  );

  svg.setAttribute("viewBox", "0 0 800 420");
  svg.style.width = "80%";
  svg.style.maxWidth = "1000px";
  svg.style.maxHeight = "55vh";
  svg.style.display = "block";
  svg.style.margin = "0 auto";

  container.appendChild(svg);

  function createShape(type, attributes) {
    let shape = document.createElementNS(
      "http://www.w3.org/2000/svg", type
    );

    for (let key in attributes) {
      shape.setAttribute(key, attributes[key]);
    }

    svg.appendChild(shape);
    return shape;
  }

  for (let i = 1; i <= 10; i++) {
    let y = 350 - (i - 1) * 34;

    createShape("line", {
      x1: 45,
      x2: 770,
      y1: y,
      y2: y,
      stroke: "#ffffff",
      opacity: 0.1
    });

    let label = createShape("text", {
      x: 20,
      y: y + 4,
      fill: "#94a3b8",
      "font-size": 12
    });

    label.textContent = i;
  }

  let groups = {};

  results.forEach(entry => {
    if (!groups[entry.day]) {
      groups[entry.day] = [];
    }

    groups[entry.day].push(entry);
  });

  let colors = {
    Monday: "#38bdf8",
    Tuesday: "#fb923c"
  };

  Object.entries(groups).forEach(([day, entries], index) => {

    let points = entries.map((entry, i) => {

      let x = 45 + (i / Math.max(1, entries.length - 1)) * 720;

      let y = 350 -
        (entry.event_affect_strength - 1) * 34;

      // Small wave effect to separate overlapping dots
      y += Math.sin(i * 0.5 + index * 2) * 5;

      return { x, y, entry };
    });

    createShape("polyline", {
      points: points.map(p => `${p.x},${p.y}`).join(" "),
      fill: "none",
      stroke: colors[day],
      "stroke-width": 1.5,
      opacity: 0.5
    });

    points.forEach((point, i) => {

      let dot = createShape("circle", {
        cx: point.x,
        cy: point.y,
        r: 3.5,
        fill: colors[day]
      });

      dot.style.cursor = "pointer";

      let tooltip = document.createElementNS(
        "http://www.w3.org/2000/svg", "title"
      );

      tooltip.textContent =
        "Day: " + day +
        "\nEvent: " + point.entry.event_name +
        "\nAffect strength: " +
        point.entry.event_affect_strength +
        "\nAfter mood: " + point.entry.after_mood;

      dot.appendChild(tooltip);

      dot.onmouseenter = function () {
        dot.setAttribute("r", 8);
        dot.setAttribute("stroke", "#ffffff");
      };

      dot.onmouseleave = function () {
        dot.setAttribute("r", 3.5);
        dot.removeAttribute("stroke");
      };

      dot.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        {
          duration: 500,
          delay: i * 5
        }
      );
    });
  });

  Object.keys(colors).forEach((day, i) => {

    createShape("circle", {
      cx: 290 + i * 150,
      cy: 390,
      r: 6,
      fill: colors[day]
    });

    let label = createShape("text", {
      x: 305 + i * 150,
      y: 395,
      fill: colors[day],
      "font-size": 14
    });

    label.textContent = day;
  });

  container.style.height = svg.getBoundingClientRect().height
    + 30 + "px";
}

// emo weather
function displayEmotionalWeather(resultObj) {
  let results = resultObj.results;
  let container = document.querySelector("#childOne");

  document.querySelector("#parent-wrapper").style.background =
    "#111827";

  description.textContent = "EMOTIONAL WEATHER";
  description.style.color = "#e2e8f0";

  let groups = {};

  results.forEach(entry => {
    if (!groups[entry.weather]) {
      groups[entry.weather] = [];
    }

    groups[entry.weather].push(entry);
  });

  let moodColors = {
    sad: "#60a5fa",
    angry: "#ef4444",
    neutral: "#94a3b8",
    calm: "#2dd4bf",
    anxious: "#facc15",
    moody: "#a78bfa",
    hurt: "#f472b6"
  };

  let grid = document.createElement("div");

  grid.style.display = "grid";
  grid.style.gridTemplateColumns =
    "repeat(auto-fit, minmax(130px, 1fr))";

  grid.style.gap = "10px";
  grid.style.padding = "15px";
  grid.style.width = "80%";
  grid.style.maxWidth = "1100px";
  grid.style.margin = "0 auto";
  grid.style.boxSizing = "border-box";

  container.appendChild(grid);

  Object.entries(groups).forEach(([weather, entries]) => {

    let panel = document.createElement("div");

    panel.style.background = "#1e293b";
    panel.style.borderRadius = "10px";
    panel.style.padding = "10px";
    panel.style.overflow = "hidden";

    let heading = document.createElement("div");

    heading.textContent = weather.toUpperCase();
    heading.style.color = "#ffffff";
    heading.style.textAlign = "center";
    heading.style.fontWeight = "bold";
    heading.style.fontSize = "13px";

    panel.appendChild(heading);

    let count = document.createElement("div");

    count.textContent = entries.length + " participants";
    count.style.color = "#94a3b8";
    count.style.textAlign = "center";
    count.style.fontSize = "11px";

    panel.appendChild(count);

    let rainArea = document.createElement("div");

    rainArea.style.position = "relative";
    rainArea.style.height = "300px";
    rainArea.style.marginTop = "15px";

    panel.appendChild(rainArea);

    entries.forEach((entry, i) => {

      let drop = document.createElement("div");

      drop.style.position = "absolute";
      drop.style.left = Math.random() * 90 + "%";
      drop.style.top = Math.random() * 85 + "%";

      drop.style.height =
        5 + entry.after_mood_strength * 2 + "px";

      drop.style.width =
        1 + entry.event_affect_strength * 0.4 + "px";

      drop.style.background =
        moodColors[entry.after_mood];

      drop.style.borderRadius = "5px";
      drop.style.transform = "rotate(15deg)";
      drop.style.opacity = "0.75";
      drop.style.cursor = "pointer";

      drop.title =
        "Weather: " + entry.weather +
        "\nEvent: " + entry.event_name +
        "\nStarting mood: " + entry.start_mood +
        "\nAfter mood: " + entry.after_mood +
        "\nMood strength: " + entry.after_mood_strength +
        "\nEvent strength: " + entry.event_affect_strength;

      drop.onmouseenter = function () {
        drop.style.transform = "rotate(15deg) scale(2)";
        drop.style.opacity = "1";
        drop.style.zIndex = "10";
        drop.style.boxShadow =
          "0 0 10px " + moodColors[entry.after_mood];
      };

      drop.onmouseleave = function () {
        drop.style.transform = "rotate(15deg)";
        drop.style.opacity = "0.75";
        drop.style.zIndex = "1";
        drop.style.boxShadow = "none";
      };

      rainArea.appendChild(drop);

      drop.animate(
        [
          {
            transform: "translateY(-30px) rotate(15deg)",
            opacity: 0
          },
          {
            transform: "translateY(0px) rotate(15deg)",
            opacity: 0.75
          }
        ],
        {
          duration: 600 + Math.random() * 1000,
          delay: Math.random() * 800,
          easing: "ease-out"
        }
      );
    });

    grid.appendChild(panel);
  });

  let legend = document.createElement("div");

  legend.style.display = "flex";
  legend.style.justifyContent = "center";
  legend.style.flexWrap = "wrap";
  legend.style.gap = "15px";
  legend.style.padding = "15px";

  Object.entries(moodColors).forEach(([mood, color]) => {

    let label = document.createElement("span");

    label.textContent = "● " + mood;
    label.style.color = color;
    label.style.fontSize = "12px";

    legend.appendChild(label);
  });

  container.appendChild(legend);

  container.style.height =
    grid.offsetHeight + legend.offsetHeight + 30 + "px";
}
};
