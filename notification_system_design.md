### Stage 1 

 so fot he REST APIs needed to display the notifications when the user is loggged in we can use 
 two apis for that one to get all the notifications and other one to get the to proirty one so that 
 that can be displayed seperatly or as pop so that the user can notice the important notifications.
 Also another api for marking a notification as read , also one api for deleting the if the user needed 

The apis is are as follows :
 1. get all notifications :
       http://20.207.122.201/notifications/all/:useremail or apibase/notifications/all/:useremail

       Authorization bearer : token 

        eg :
        request(get): http://20.207.122.201/notifications/all/testuser@gmail.com 
        Authorization bearer : token 
        response (200 ok): 
       {
        "notifications":
        { 
            "ID":"d146095a",
            "Type":"Result",
            "Message":"mid-sem",
            "Timestamp":"2026-04-22 17:51:30"
       },
         { 
            "ID":"d146095a23",
            "Type":"Result",
            "Message":"end-sem",
            "Timestamp":"2026-05-22 17:51:30"
       }
       }

     This api is used to get all the notificaions for the logged in user 

 2. get top priority  notifications :
       http://20.207.122.201/notifications/all-priority/:useremail or apibase/all-notifications/priority/:useremail
       Authorization bearer : token 
        eg :
        request(get): http://20.207.122.201/notifications/all-priority/testuser@gmail.com 
        Authorization bearer : token 
        response (200 ok): 
       {
        "notifications":
        { 
            "ID":"f146095a",
            "Type":"Placement",
            "Message":"csx hiring ",
            "Timestamp":"2026-04-22 17:51:30"
       },
         { 
            "ID":"d146095a23",
            "Type":"Result",
            "Message":"end-sem",
            "Timestamp":"2026-05-22 17:51:30"
       }
       }

     this api is used to get all top priority the notificaions for the logged in user , this will be in the 
     order , Placement>result>event . This will be very useful so that in the forntend we can call this api and highlight the important notifications.

 3. To mark a notification as read  :
       http://20.207.122.201/notifications/mark-seen or  apibase/notifications/mark-seen
        Authorization bearer : token 

        eg :
        request(post): http://20.207.122.201/notifications/all/testuser@gmail.com 
        Authorization bearer : token 
        raw json data :
        {
            {
            "email": "ananthakrishnans075@gmail.com",
            "ID":"d146095a"
            }
        }
        response (200 ok): 
       {
        "notification successfuly marked as seen "
    
       }

     This api is used to mark a notification as seen 

 4. To mark a delete notification:
       http://20.207.122.201/notifications/remove or  apibase/notifications/remove
        Authorization bearer : token 

        eg :
        request(DELETE): http://20.207.122.201/notifications/remove
        Authorization bearer : token 
        raw json data :
        {
            {
            "email": "ananthakrishnans075@gmail.com",
            "ID":"d146095a"
            }
        }
        response (200 ok): 
       {
        "notification successfuly deleted "
    
       }

     This api is used to delete a notification that user already read or old notifications



### Stage 2 — Database Design
 For the data base we can use PostgreSQL. This will give us - 
        - structured notification data
        -indexing support
        -relational queries
        -scalability
        -Schema
 on compared to no sql databses , we can use sql data base base because here notification structured. Also the data will be large and we need to access it faslty , so the indexing and relations queries can help us to reduce the response time 

 The notifications table contains fields including id, student_id, type, title, message, is_read, and created_at. To improve query performance, indexes are created on frequently queried columns such as student_id, is_read, and created_at ,since students frequently fetch unread notifications sorted by timestamp.

 CREATE TABLE notifications (
   id UUID PRIMARY KEY,
    student_id INT,
    type VARCHAR(20),
    title TEXT,
    message TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
 Indexes
    CREATE INDEX idx_student_read ON notifications(student_id, is_read);

    CREATE INDEX idx_created_atON notifications(created_at DESC);
 Example Queries
   Fetch unread
     SELECT * FROM notifications WHERE student_id = 1042 AND is_read = false
     ORDER BY created_at DESC
     LIMIT 20;
 Mark read
     UPDATE notifications SET is_read = true
     WHERE id = 'abc';

The Scaling Problems:
 As the system grows to millions of notifications, several scalability challenges may arise, including slow queries, heavy database loading time , increased storage requirements, and high concurrent access from users. To address these issues, I will use multiple optimization strategies such as indexing, Redis caching, pagination, and introducing read replicas etc  for handling read-heavy workloads. Pagination prevents the frontend from loading excessive data at once, while Redis caching reduces repetitive database access for frequently requested notifications.





### Stage 3

The provided SQL query becomes slow when the notifications table grows to millions of records because it 
performs inefficient operations. The query uses SELECT *, which retrieves unnecessary columns and increases 
data transfer overhead.Also we can see there is no pagination or limit , meaning the database may return a 
very large rows as result .  orting unread notifications without  indexing increases response time because 
the database may perform a full table scan.

To optimize the query, only required columns should be selected instead of using SELECT *. An index should 
also be created on student_id, is_read, and created_at because these columns are used together in filtering 
and sorting operations. The optimized query fetches only necessary fields. Also since we are using indexing 
it  significantly improving performance and reduce response time .

Although one suggestion was to create indexes on every column, I do not consider this an effective 
solution. Excessive indexing increases storage usage and slows down insert, update, and delete operations 
because every index must also be updated. Proper indexing should only at required columns that are 
frequently used in filtering, sorting.

To identify all students who received placement notifications in the last seven days, I designed a query that filters notifications based on notification type and timestamp range. With indexing, the query complexity improves.

  Query : 
     SELECT id, type, message, created_at FROM notifications
     WHERE student_id = 1042 AND is_read = false
     ORDER BY created_at DESC
     LIMIT 20;

  ndex
    CREATE INDEX idx_notifications ON notifications(student_id, is_read, created_at DESC);

The logging middleware is also integrated with database monitoring to log slow queries, failed executions, and performance bottlenecks. This helps identify optimization opportunities during scaling.





### Stage 4

Fetching notifications repeatedly on every page load creates excessive pressure on the database, server  
and impacts user experience by creating long response time. To improve performance and reduce load, I 
propose multiple optimization techniques.

The first optimization is Redis caching. Frequently accessed notifications and unread notification counts 
are stored in Redis so that repeated requests can be taken directly from memory instead of querying the 
database every time. This  reduces database load and improves response times.

The second optimization is pagination. Instead of loading all notifications at once, the frontend requests 
notifications in smaller number using page numbers. This reduces both database workload and frontend over 
rendering .

Using read replicas to separate read-heavy workloads from write operations. Read replicas distribute 
traffic across multiple database instances, preventing the primary database from becoming overloaded. 

Each optimization introduces tradeoffs. Redis caching improves speed but increases infrastructure 
complexity. Read replicas improve scalability but may introduce eventual consistency delays. These should 
be balanced so that we can get good response.

The logging middleware tracks cache hits, cache misses, API latency, and database response times to continuously monitor system performance.


### Stage 5

The original implementation for notifying all students processes notifications sequentially, making it extremely slow and unreliable for large-scale broadcasting. When sending notifications to 50,000 students, execution causes long response times, api  blocking,server overload , higher database load  and more  chances of failure. If the email service fails midway, some students may receive notifications while others do not, creating inconsistency in the system.

To solve this problem, I suggest  using asynchronous job queues. Instead of sending emails and notifications directly inside the api request, the api pushes jobs into a queue using systems such as RabbitMQ. Dedicated worker processes consume these jobs independently and handle email delivery, database insertion, and real-time push notifications concurrently.

In my design, notifications are first saved into the database before attempting email delivery. This guarantees content saftey.  Email sending and push notification delivery happen asynchronously and independently of the database operation. So database and server loads will be low.

This queue-based architecture improves reliability, scalability, and fault tolerance. Multiple worker processes can run in parallel to process thousands of notifications concurrently. The api becomes faster because it only inserts jobs into the queue instead of performing heavy operations directly.

The custom logging middleware is integrated throughout the workflow. Queue insertion events, worker processing, retry attempts, delivery failures, and successful completions are all logged for monitoring and debugging. This can identify if there is error in any of the steps.


### stage - 6

I implemented a Priority Inbox system that displays the most important notifications first. The application 
fetches notifications from the api and assigns different priority values based on the notification type, 
where placement notifications have the highest priority, followed by results and events. A score is 
calculated using both the notification priority and the notification timestamp so that recent and important 
notifications appear at the top. The notifications are then sorted according to their scores, and the top 
notifications are shown to the user. I also integrated the custom logging middleware to log notification 
fetching, processing, and error handling for better monitoring and debugging. Aslo I have added the screenshot of results in folder stage-6-results , the screenshot of terminal and postman.

setup: 
  npm install in both given below
    /logging_middleware
   /notification_app_be
  create env file with token
  then node server.js


### Stage 7 