
function getTempIcon(temp) {
  switch (true) {
    case (temp <= 0):
      return "icons/freezing.png";
    case (temp <= 15):
      return "icons/cold.png";
    case (temp <= 25):
      return "icons/mild.png";
    case (temp <= 35):
      return "icons/warm.png";
    default:
      return "icons/hot.png";
  }
}

function getTempVid(temp) {
  switch (true) {
    case (temp <= 0):
      return "videos/freezing.mp4";
    case (temp <= 15):
      return "videos/cold.mp4";
    case (temp <= 25):
      return "videos/mild.mp4";
    case (temp <= 35):
      return "videos/warm.mp4";
    default:
      return "videos/hot.mp4";
  }
}

function getData() {

  const cityCountryName = document.getElementById('cityCountryName').value
  if (!cityCountryName) {
    alert("Please Enter a City or Country Name!")
    return
  }

  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityCountryName}&count=1&language=en&format=json`)
    .then(response => response.json()) // convert to JS object
    .then(data1 => {
      if (!data1.results) {
        alert("Incorrect City or Country Name!")
        return
      }

      const longitude = data1.results[0].longitude;
      const latitude = data1.results[0].latitude;

      return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,cloud_cover&timezone=auto&past_days=1`)
    })
    .then(response => response.json())
    .then(data2 => {
      const cityTitle = cityCountryName.charAt(0).toUpperCase()+cityCountryName.slice(1)
      document.getElementById('cityTitle').textContent = cityTitle

      // getting the Current temprature
      const now = new Date();
      const currentHour = now.toISOString().slice(0, 13) + ":00";
      const index = data2.hourly.time.indexOf(currentHour);
      const tempNow = index !== -1 ? data2.hourly.temperature_2m[index] : null;
      document.getElementById('vidBg').src = getTempVid(tempNow)
      document.getElementById('currentTemp').innerHTML = `${tempNow} ${data2.hourly_units.temperature_2m}`
      document.getElementById('tempIcon').src = getTempIcon(tempNow)
      document.getElementById('tempIcon').style.visibility = "visible"



      // getting the temprature of 6 hours 
      const times = data2.hourly.time;
      const temps = data2.hourly.temperature_2m;

      const hourlyTimeRow = document.getElementById("hourlyTimeRow");
      const hourlyTempRow = document.getElementById("hourlyTempRow");
      const hourlyIconRow = document.getElementById("hourlyIconRow");

      hourlyTimeRow.innerHTML = ""
      hourlyTempRow.innerHTML = ""
      hourlyIconRow.innerHTML = ""

      for (let i = 0; i < 6; i++) {
        hourlyTimeRow.innerHTML += `<td>${times[i].slice(11)}</td>`;
        hourlyTempRow.innerHTML += `<td>${temps[i]} °C</td>`;
        hourlyIconRow.innerHTML += `<td><img src="${getTempIcon(temps[i])}" alt="" style="width:80px; height:80px;"></td>`;
      }

      //getting temprature of 6 days
      const dailyTemps = {};
      let numOfDays = 0

      data2.hourly.time.forEach((time, i) => {
        const date = time.split("T")[0];
        if (!dailyTemps[date]) {
          dailyTemps[date] = { sum: 0, count: 0 };
          numOfDays++
        }

        if (dailyTemps[date]) {
          dailyTemps[date].sum += data2.hourly.temperature_2m[i];
          dailyTemps[date].count += 1;
        }
        if (numOfDays == 7) return

      });

      //calculating averages
      const dailyAverages = {};
      for (const date in dailyTemps) {
        dailyAverages[date] = Math.trunc(dailyTemps[date].sum / dailyTemps[date].count);
      }
      // console.log(dailyAverages);

      const dailyTimeRow = document.getElementById("dailyTimeRow");
      const dailyTempRow = document.getElementById("dailyTempRow");
      const dailyIconRow = document.getElementById("dailyIconRow");

      dailyTimeRow.innerHTML = ""
      dailyTempRow.innerHTML = ""
      dailyIconRow.innerHTML = ""

      //implementing the daily table
      for (let key in dailyAverages) {
        dailyTimeRow.innerHTML += `<td>${key}</td>`;
        dailyTempRow.innerHTML += `<td>${dailyAverages[key]} °C</td>`;
        dailyIconRow.innerHTML += `<td><img src="${getTempIcon(dailyAverages[key])}" alt="" style="width:80px; height:80px;"></td>`;
      }


    })
    .catch(error => {
      console.error("Errors:", error);
    });
}


document.addEventListener('keydown', function (e) {
  if (e.key === "Enter") {
    getData()
  }
})