ALLOOOO

Exercise 3 explores the relationship between events, weather conditions and human emotions using a fictional dataset of 1000 entries provided by Sabine. MongoDB was used to retrieve and organize all the data, and JavaScript is used to create the visuals.

Query 3 - Mood Garden

The $in operator selects all the documents where the after_mood belongs positive_moods array. MongoDB does the filtering and sends the results back to the client.

I created a colourful visualization that represents positive moods. Each circle is a participant, its colour represents their after-mood and the size of the circle is the strength of that mood.

Queery 4 - Event Skyline

The find() method find all documents in the collection. The sort("event_name", 1) method organizes the results alphabetically by event name. Value 1 represents ascending order.

I wanted to represent the popularity of different events through a city skyline, but it ended up looking more like a music visualizer. Each building represents an event (named at the bottom) and each floor represents an individual participant. The height of the buildings are the number of participants associated with said event. The brightness of each floor is the event_affect_strength.

Query 5 - Two-Day Waves

The $in ooperator grabs only documents associated with Monday or Tuesday. Results are then sorted in ascending order according to event_affect_strength. It combines filtering and sorting from the last 2 queries.

I'm comparing Monday and Tuesday through two ascending waves. Monday is blue and Tuesday is orange. Each dot in the wave is an individual. Its vertical position is the event_affect_strength. The waves are just a small decoration. Horizontal position is its position in the sorted results for that day.

Query 6 - Emotional Weather

The $in operator is applied to both start_mood and after_mood using the negative_moods array. Mongo requires both conditions to be satisfied. Matching documents are then sorted alphabetically by weather.

I connected weather conditions with negative emotional experiences through a representation of rainfall, kind of like a weather forecast, but its always raining. Each weather condition has its own panel of colourful raindrops/ Each raindrop is a participant. The length of the drops represent their after-mood strength, its thickness is event_affect_strength, and its colour is the after-mood.
