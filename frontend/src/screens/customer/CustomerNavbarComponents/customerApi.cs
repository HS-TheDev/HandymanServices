using HandymanServicesApi.Models;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Web;
using System.Web.Http;

namespace HandymanServicesApi.Controllers
{
    public class CustomerController : ApiController
    {
        HandymanServicesDBEntities db = new HandymanServicesDBEntities();

        public CustomerController()
        {
            db.Configuration.LazyLoadingEnabled = false;
            db.Configuration.ProxyCreationEnabled = false;
        }
        [HttpPost]
        [Route("Customerapi/GetAvailableHandymenWithScheduling")]
        public IHttpActionResult GetAvailableHandymenWithScheduling([FromBody] JObject data)
        {
            try
            {
                // Capture current date/time at the start of the request
                DateTime currentDateTime = DateTime.Now;

                string customerId = data["CustomerID"].ToObject<string>();
                var subServiceIds = data["SubServiceIds"].ToObject<List<int>>();
                var requestedSlots = data["ScheduleDates"].ToObject<List<RequestedSlot>>();
                decimal totalHours = data["TotalHours"].ToObject<decimal>();
                DateTime startDate = data["StartDate"].ToObject<DateTime>();
                double customerLat = data["lat"].ToObject<double>();
                double customerLng = data["Lng"].ToObject<double>();

                // Get IsUrgent flag from request (default to false if not provided)
                bool isUrgent = data["IsUrgent"]?.ToObject<bool>() ?? false;


                // Get OutOfRegular flag from request (default to false if not provided)
                bool outOfRegular = data["IsOutOfRegular"]?.ToObject<bool>() ?? false;

                decimal hoursPerSlot = 1m;

                // Get customer's favorite handymen IDs for quick lookup
                var favoriteHandymanIds = db.FavoriteHandymen
                    .Where(f => f.customer_id == customerId)
                    .Select(f => f.handyman_id)
                    .ToList();

                var allHandymen = db.HandyManServices
                    .Where(x => x.sub_service_id.HasValue && subServiceIds.Contains(x.sub_service_id.Value))
                    .Select(x => x.handyman_id)
                    .Distinct()
                    .ToList();

                if (allHandymen.Count == 0)
                {
                    return Ok(new
                    {
                        Message = "No matching handymen found.",
                        Handymen = new List<object>(),
                        CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                        CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                        RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                        RequestedStartTime = startDate.ToString("hh:mm:ss tt"),
                        IsUrgent = isUrgent,
                        BusyHandymanCount = 0,
                        PeakLevel = "Normal"
                    });
                }

                // PEAK HOURS LOGIC: Calculate busy handyman count
                var busyHandymanCount = db.Requests
                    .Where(r => allHandymen.Contains(r.handyman_id.Trim()) &&
                               (r.status.Trim().ToLower() == "schedule" ||
                                r.status.Trim().ToLower() == "ongoing"))
                    .Select(r => r.handyman_id.Trim())
                    .Distinct()
                    .Count();

                // Determine peak hours multiplier based on busy handyman count
                decimal peakHoursMultiplier = 1m;
                bool isPeakHours = false;
                string peakLevel = "Normal";

                if (busyHandymanCount >= 5)
                {
                    peakHoursMultiplier = 2m;
                    isPeakHours = true;
                    peakLevel = "High Peak";
                }
                else if (busyHandymanCount >= 1)
                {
                    peakHoursMultiplier = 1.5m;
                    isPeakHours = true;
                    peakLevel = "Medium Peak";
                }

                // Determine urgent booking multiplier
                decimal urgentMultiplier = isUrgent ? 2m : 1m;

                // Calculate combined multiplier (peak hours + urgent)
                decimal totalMultiplier = peakHoursMultiplier * urgentMultiplier;

                var availableHandymen = new List<HandymanAvailability>();
                var debugInfo = new List<string>();

                foreach (var handymanId in allHandymen)
                {
                    var availability = CalculateHandymanAvailability(handymanId, requestedSlots, startDate, totalHours, subServiceIds, hoursPerSlot, outOfRegular);

                    if (availability != null && availability.AvailableSlots.Count > 0)
                    {
                        availableHandymen.Add(availability);
                        debugInfo.Add($"Handyman {handymanId}: Available");
                    }
                    else
                    {
                        debugInfo.Add($"Handyman {handymanId}: Not available");
                    }
                }

                if (availableHandymen.Count == 0)
                {
                    return Ok(new
                    {
                        Message = "No available handymen.",
                        Handymen = new List<object>(),
                        Debug = debugInfo,
                        TotalHandymenChecked = allHandymen.Count,
                        BusyHandymanCount = busyHandymanCount,
                        IsPeakHours = isPeakHours,
                        PeakLevel = peakLevel,
                        PeakHoursMultiplier = peakHoursMultiplier,
                        IsUrgent = isUrgent,
                        UrgentMultiplier = urgentMultiplier,
                        TotalMultiplier = totalMultiplier,
                        CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                        CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                        RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                        RequestedStartTime = startDate.ToString("hh:mm:ss tt")
                    });
                }

                var finalList = new List<object>();
                int displayId = 1;
                var filteringReasons = new List<string>();
                List<RequestedSlot> checkSlots = requestedSlots;
                List<string> handymanOutOfRegularCheck = new List<string>();
                List<string> handymanOutOfRegular = new List<string>();

                if (outOfRegular == true)
                {
                    foreach (var checkoutofRegular in checkSlots)
                    {
                        var slotId = checkoutofRegular.slotId;
                        var dayId = checkoutofRegular.day_id;
                        handymanOutOfRegularCheck = (from h in db.Handymen
                                                     join sh in db.HandyManSchedules on h.handyman_id
                                                     equals sh.handyman_id
                                                     where
                                                     sh.slot_id == slotId
                                                     && sh.day_id == dayId
                                                     && sh.status == 1
                                                     select h.handyman_id
                                                     ).Distinct().ToList();
                    }
                    for (int i = 0; i < handymanOutOfRegularCheck.Count; i++) 
                    {
                        handymanOutOfRegular.Add(handymanOutOfRegularCheck[i]);
                    }
                }


                foreach (var handymanAvail in availableHandymen)
                {
                    var handyman = db.Handymen.FirstOrDefault(h => h.handyman_id == handymanAvail.HandymanId);
                    if (handyman == null)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No handyman record found");
                        continue;
                    }

                    var user = db.Users.FirstOrDefault(u => u.user_id == handyman.user_id);
                    if (user == null)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No user record found");
                        continue;
                    }

                    if (!user.locationlat.HasValue || !user.locationlong.HasValue)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Missing location data");
                        continue;
                    }

                    double distance = CalculateDistance(customerLat, customerLng, user.locationlat.Value, user.locationlong.Value);

                    if (handyman.radius.HasValue && distance > handyman.radius.Value)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Outside radius (Distance: {distance:F2} km, Radius: {handyman.radius.Value} km)");
                        continue;
                    }

                    // ✅ STEP 1: Get base services with original prices
                    var providedServices = (from hs in db.HandyManServices
                                                join ss in db.SubServices on hs.sub_service_id equals ss.sub_service_id
                                                where hs.handyman_id == handymanAvail.HandymanId &&
                                                      hs.sub_service_id.HasValue &&
                                                      subServiceIds.Contains(hs.sub_service_id.Value)
                                                select new
                                                {
                                                    ss.sub_service_id,
                                                    ss.sub_service_name,
                                                    basePricePerHour = hs.price ?? 0
                                                }).AsEnumerable()
                    .Select(x => new
                    {
                        sub_service_id = x.sub_service_id,
                        sub_service_name = x.sub_service_name,
                        orignalPrice = (decimal)x.basePricePerHour * peakHoursMultiplier,
                        //urgentPrice = isUrgent ? (decimal)x.basePricePerHour * 2 * peakHoursMultiplier : (decimal)x.basePricePerHour * peakHoursMultiplier,
                        finalPrice = (decimal)(isUrgent ? x.basePricePerHour * 2 : x.basePricePerHour) * peakHoursMultiplier,

                    }).ToList();

                    if (!providedServices.Any())
                    {
                        continue;
                    }

                    if (providedServices.Count == 0)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No matching services");
                        continue;
                    }

                    // ✅ STEP 2: Apply multiplier to EACH subservice price
                    //var providedServices = baseProvidedServices.Select(s => new
                    //{
                    //    sub_id = s.sub_service_id,
                    //    name = s.sub_service_name,
                    //    basePricePerHour = (decimal)s.basePricePerHour,
                    //    pricePerHour = s.basePricePerHour * totalMultiplier
                    //}).ToList();

                    var imageData = GetProfileImageBase64(user.userimage);
                    string profileImageBase64 = imageData.Base64Image;
                    string imageContentType = imageData.ContentType;

                    var experienceYears = GetHandymanExperienceYearsByHID(handyman.handyman_id);

                    // Check if this handyman is a favorite
                    bool isFavorite = favoriteHandymanIds.Contains(handyman.handyman_id);
                    bool NotisRegular = false;
                    if (outOfRegular == true) {

                        NotisRegular = !handymanOutOfRegular.Contains(handyman.handyman_id);
                    }

                    // ✅ STEP 3: Calculate totals from the multiplied prices
                    decimal baseTotalPrice = providedServices.Sum(s => s.orignalPrice);
                    decimal urgentTotalPrice = providedServices.Sum(s => s.urgentPrice);
                    decimal finalTotalPrice = providedServices.Sum(s => s.finalPrice);

                    decimal convertedBaseTotalPrice = baseTotalPrice;
                    decimal convertedFinalTotalPrice = finalTotalPrice;

                    if (outOfRegular == true)
                    {
                        convertedBaseTotalPrice *= 2;
                        convertedFinalTotalPrice *= 2;
                        if (isFavorite == true)
                        {

                            convertedBaseTotalPrice += 200;
                            convertedFinalTotalPrice += 200;
                        }

                    }else
                    {
                        if (isFavorite == true)
                        {

                            convertedBaseTotalPrice += 200;
                            convertedFinalTotalPrice += 200;
                        }
                    }


                        finalList.Add(new
                        {
                            id = displayId,
                            userId = handyman.user_id,
                            handymanId = handyman.handyman_id,
                            name = $"{user.fname} {user.lname}",
                            rating = handyman.rating,
                            experienceYears = experienceYears,
                            distance = Math.Round(distance, 2),
                            radius = handyman.radius ?? 0,
                            baseTotalPrice = convertedBaseTotalPrice,
                            totalPrice = convertedFinalTotalPrice,
                            isPeakHoursPricing = isPeakHours,
                            peakHoursMultiplier = peakHoursMultiplier,
                            peakLevel = peakLevel,
                            isUrgent = isUrgent,
                            urgentMultiplier = urgentMultiplier,
                            totalMultiplier = totalMultiplier,
                            totalDaysRequired = handymanAvail.TotalDaysRequired,
                            scheduledDates = handymanAvail.ScheduledDates,
                            imageContentType = imageContentType,
                            image = profileImageBase64,
                            imagePath = user.userimage,
                            // ✅ STEP 4: Include both base and final prices in subservices
                            subservices = providedServices,
                            providesAllServices = true,
                            isFavorite = isFavorite,
                            isRegularNot=NotisRegular,
                        });

                    displayId++;
                }

                return Ok(new
                {
                    CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                    CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                    RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                    RequestedStartTime = startDate.ToString("hh:mm:ss tt"),

                    // Peak Hours Information
                    BusyHandymanCount = busyHandymanCount,
                    IsPeakHours = isPeakHours,
                    PeakLevel = peakLevel,
                    PeakHoursMultiplier = peakHoursMultiplier,
                    PeakHoursThreshold = "5 handymen = 1.5x, 10+ handymen = 2x",

                    // Urgent Booking Information
                    IsUrgent = isUrgent,
                    UrgentMultiplier = urgentMultiplier,
                    TotalMultiplier = totalMultiplier,

                    ReceivedCustomerID = customerId,
                    ReceivedSubServices = subServiceIds,
                    TotalHours = totalHours,
                    StartDate = startDate.ToString("yyyy-MM-dd"),
                    RequestedSlots = requestedSlots,
                    CustomerLocation = new { customerLat, customerLng },
                    TotalHandymenFound = allHandymen.Count,
                    AvailableHandymenCount = availableHandymen.Count,
                    FilteredHandymenCount = finalList.Count,
                    FilteringReasons = filteringReasons,
                    DebugInfo = debugInfo,
                    Handymen = finalList
                        .OrderBy(h => ((dynamic)h).totalDaysRequired)
                        .ThenBy(h => ((dynamic)h).distance)
                        .ToList()
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // Add this helper class at the top of your controller or in a separate file
        public class ImageData
        {
            public string Base64Image { get; set; }
            public string ContentType { get; set; }
        }


        private ImageData GetProfileImageBase64(string imagePath)
        {
            if (string.IsNullOrEmpty(imagePath))
                return new ImageData { Base64Image = null, ContentType = null };

            var filePath = HttpContext.Current.Server.MapPath($"~/{imagePath}");

            if (!File.Exists(filePath))
                return new ImageData { Base64Image = null, ContentType = null };

            try
            {
                var fileBytes = File.ReadAllBytes(filePath);
                var base64Image = Convert.ToBase64String(fileBytes);

                var extension = Path.GetExtension(filePath).ToLower();
                string contentType;

                switch (extension)
                {
                    case ".jpg":
                    case ".jpeg":
                        contentType = "image/jpeg";
                        break;
                    case ".png":
                        contentType = "image/png";
                        break;
                    case ".gif":
                        contentType = "image/gif";
                        break;
                    case ".webp":
                        contentType = "image/webp";
                        break;
                    default:
                        contentType = "image/jpeg";
                        break;
                }

                return new ImageData
                {
                    Base64Image = base64Image,
                    ContentType = contentType
                };
            }
            catch
            {
                return new ImageData { Base64Image = null, ContentType = null };
            }
        }
        private int GetHandymanExperienceYearsByHID(string handymanId)
        {
            try
            {
                var totalExperience = db.handyman_certification
                    .Where(cert => cert.handyman_id == handymanId)
                    .Sum(cert => (int?)cert.experience_year) ?? 0;

                return totalExperience;
            }
            catch
            {
                return 0;
            }
        }

        private HandymanAvailability CalculateHandymanAvailability(string handymanId, List<RequestedSlot> requestedSlots, DateTime startDate, decimal totalHours, List<int> subServiceIds, decimal hoursPerSlot, bool outOfRegular)
        {
            var availableSlots = new List<AvailableSlot>();
            var scheduledDates = new List<DateTime>();

            // Get current date and time for shift rule
            DateTime now = DateTime.Now;

            foreach (var slot in requestedSlots)
            {
                DateTime checkDate = GetNextDateWithDayId(startDate, slot.day_id);

                // SHIFT RULE: If checkDate is the same day as today and the slot time has already passed => push this occurrence to next week
                if (checkDate.Date == now.Date)
                {
                    var slotTimes = db.ScheduleSlots.FirstOrDefault(s => s.slot_id == slot.slotId);

                    if (slotTimes != null)
                    {
                        // Try to parse slot_end time
                        TimeSpan? parsedSlotEnd = TryParseTimeString(slotTimes.slot_end);

                        if (parsedSlotEnd.HasValue)
                        {
                            DateTime slotEndDateTime = checkDate.Date.Add(parsedSlotEnd.Value);
                            if (now > slotEndDateTime)
                            {
                                // Slot has passed, shift to next week
                                checkDate = checkDate.AddDays(7);
                            }
                        }
                        else
                        {
                            // Fallback: try parsing slot_start and assume a 1-hour slot
                            TimeSpan? parsedSlotStart = TryParseTimeString(slotTimes.slot_start);
                            if (parsedSlotStart.HasValue)
                            {
                                DateTime estimatedSlotEnd = checkDate.Date.Add(parsedSlotStart.Value).AddHours(1);
                                if (now > estimatedSlotEnd)
                                {
                                    checkDate = checkDate.AddDays(7);
                                }
                            }
                        }
                    }
                }

                bool worksThisSlot = db.HandyManSchedules.Any(s =>
                    s.handyman_id == handymanId &&
                    s.day_id == slot.day_id &&
                    s.slot_id == slot.slotId &&
                    s.status == 1);

                if (!worksThisSlot && outOfRegular == false)
                {
                    continue;
                }

                var matchingReqIds = db.RequestDatas
                    .Where(rd =>
                        DbFunctions.TruncateTime(rd.service_date) == checkDate.Date &&
                        rd.day_id == slot.day_id &&
                        rd.slot_id == slot.slotId)
                    .Select(rd => rd.req_id)
                    .Distinct()
                    .ToList();

                var isBooked = matchingReqIds.Any(reqId =>
                {
                    var req = db.Requests.FirstOrDefault(r => r.req_id == reqId && r.handyman_id.Trim() == handymanId.Trim());
                    if (req == null) return false;
                    string status = req.status?.Trim().ToLower();
                    return status == "schedule" || status == "ongoing";
                });

                if (!isBooked)
                {
                    availableSlots.Add(new AvailableSlot
                    {
                        date = checkDate.ToString("yyyy-MM-dd"),
                        day_id = slot.day_id,
                        slotId = slot.slotId
                    });

                    if (!scheduledDates.Contains(checkDate))
                    {
                        scheduledDates.Add(checkDate);
                    }
                }
            }

            if (availableSlots.Count == 0)
            {
                return null;
            }

            int totalSlotsNeeded = (int)Math.Ceiling(totalHours / hoursPerSlot);
            int cyclesRequired = (int)Math.Ceiling((decimal)totalSlotsNeeded / availableSlots.Count);

            var completeSchedule = new List<AvailableSlot>();
            var scheduledDatesList = new List<ScheduledDate>();
            var uniqueDates = new HashSet<DateTime>();
            var processedSlots = new HashSet<string>();

            for (int i = 0; i < totalSlotsNeeded; i++)
            {
                int slotIndex = i % availableSlots.Count;
                var baseSlot = availableSlots[slotIndex];

                int cycleNumber = i / availableSlots.Count;

                DateTime baseDate = DateTime.ParseExact(baseSlot.date, "yyyy-MM-dd", null);
                DateTime scheduleDate = baseDate.AddDays(cycleNumber * 7);

                var slotTimes = db.ScheduleSlots.FirstOrDefault(s => s.slot_id == baseSlot.slotId);

                completeSchedule.Add(new AvailableSlot
                {
                    date = scheduleDate.ToString("yyyy-MM-dd"),
                    day_id = baseSlot.day_id,
                    slotId = baseSlot.slotId
                });

                string slotKey = $"{scheduleDate:yyyy-MM-dd}{baseSlot.day_id}{baseSlot.slotId}";
                if (!processedSlots.Contains(slotKey))
                {
                    scheduledDatesList.Add(new ScheduledDate
                    {
                        date = scheduleDate.ToString("yyyy-MM-dd"),
                        day_id = baseSlot.day_id,
                        slotId = baseSlot.slotId,
                        Time = slotTimes != null ? $"{slotTimes.slot_start} - {slotTimes.slot_end}" : ""
                    });
                    processedSlots.Add(slotKey);
                }

                uniqueDates.Add(scheduleDate);
            }

            int totalDaysRequired = uniqueDates.Count;
            decimal hoursPerDay = totalHours / totalDaysRequired;

            return new HandymanAvailability
            {
                HandymanId = handymanId,
                AvailableSlots = completeSchedule,
                TotalAvailableHours = availableSlots.Count * hoursPerSlot,
                HoursPerDay = hoursPerDay,
                TotalDaysRequired = totalDaysRequired,
                ScheduledDates = scheduledDatesList
            };
        }

        // Helper - parse time string into TimeSpan? (supports multiple formats)
        private TimeSpan? TryParseTimeString(string timeString)
        {
            if (string.IsNullOrWhiteSpace(timeString))
                return null;

            timeString = timeString.Trim();

            // Try TimeSpan first (formats like "HH:mm:ss" or "hh:mm")
            if (TimeSpan.TryParse(timeString, out TimeSpan ts))
                return ts;

            // Try DateTime parse (like "2:00 PM", "14:00", etc.)
            if (DateTime.TryParseExact(timeString,
                new[] {
            "h\\:mm", "hh\\:mm", "h\\:mm\\:ss", "hh\\:mm\\:ss",
            "h:mm tt","hh:mm tt","H:mm","HH:mm","HH:mm:ss","H:mm:ss"
                },
                System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None, out DateTime dtExact))
            {
                return dtExact.TimeOfDay;
            }

            // Try loose DateTime parse
            if (DateTime.TryParse(timeString, out DateTime dtLoose))
                return dtLoose.TimeOfDay;

            return null;
        }

        // ONLY THIS METHOD CHANGED - Check exact dates from StartDate
        private DateTime GetNextDateWithDayId(DateTime startDate, int dayId)
        {
            int startDayOfWeek = (int)startDate.DayOfWeek;
            int targetDay = dayId == 1 ? 0 : dayId - 1;

            int daysAhead = (targetDay - startDayOfWeek + 7) % 7;
            // REMOVED: if (daysAhead == 0) daysAhead = 7;
            // Now allows same-day booking and checks exact dates from startDate

            return startDate.AddDays(daysAhead);
        }

        public class RequestedSlot
        {
            public int day_id { get; set; }
            public int slotId { get; set; }
        }

        public class ScheduledDate
        {
            public string date { get; set; }
            public int day_id { get; set; }
            public int slotId { get; set; }
            public string Time { get; set; }
        }

        public class AvailableSlot
        {
            public string date { get; set; }
            public int day_id { get; set; }
            public int slotId { get; set; }
        }

        public class HandymanAvailability
        {
            public string HandymanId { get; set; }
            public List<AvailableSlot> AvailableSlots { get; set; }
            public decimal TotalAvailableHours { get; set; }
            public decimal HoursPerDay { get; set; }
            public int TotalDaysRequired { get; set; }
            public List<ScheduledDate> ScheduledDates { get; set; }
        }

        private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        {
            double R = 6371;
            double dLat = (lat2 - lat1) * Math.PI / 180;
            double dLon = (lon2 - lon1) * Math.PI / 180;
            double a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                       Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
                       Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
            double c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
            return R * c;
        }


        //[HttpPost]
        //[Route("Customerapi/GetAvailableHandymenWithScheduling")]
        //public IHttpActionResult GetAvailableHandymenWithScheduling([FromBody] JObject data)
        //{
        //    try
        //    {
        //        if (data == null)
        //            return BadRequest("Request data is required");

        //        string customerId = data["CustomerID"]?.ToObject<string>();
        //        var subServiceIds = data["SubServiceIds"]?.ToObject<List<int>>();
        //        var requestedSlots = data["ScheduleDates"]?.ToObject<List<RequestedSlot>>();
        //        decimal totalHours = data["TotalHours"]?.ToObject<decimal>() ?? 0;
        //        DateTime startDate = DateTime.Now;

        //        if (data["StartDate"] != null)
        //        {
        //            string startDateString = data["StartDate"].ToString();
        //            if (!DateTime.TryParseExact(startDateString, "dd-MM-yyyy", null, System.Globalization.DateTimeStyles.None, out startDate))
        //                return BadRequest("Invalid StartDate format. Use dd-MM-yyyy");
        //        }

        //        double customerLat = data["lat"]?.ToObject<double>() ?? 0;
        //        double customerLng = data["Lng"]?.ToObject<double>() ?? 0;

        //        if (string.IsNullOrEmpty(customerId) || subServiceIds == null || !subServiceIds.Any())
        //            return BadRequest("CustomerID and SubServiceIds are required");

        //        if (requestedSlots == null || !requestedSlots.Any())
        //            return BadRequest("At least one time slot must be selected");

        //        if (totalHours <= 0)
        //            return BadRequest("Total hours must be greater than 0");

        //        var favoriteHandymanIds = db.FavoriteHandymen
        //            .Where(f => f.customer_id == customerId)
        //            .Select(f => f.handyman_id)
        //            .ToList();

        //        var allHandymen = db.HandyManServices
        //            .Where(x => x.sub_service_id.HasValue && subServiceIds.Contains(x.sub_service_id.Value))
        //            .Select(x => x.handyman_id)
        //            .Distinct()
        //            .ToList();

        //        if (!allHandymen.Any())
        //            return Ok(new { Success = true, Message = "No handymen found for the selected services.", Handymen = new List<object>() });

        //        var availableHandymen = new List<HandymanAvailability>();
        //        const decimal hoursPerSlot = 1m;

        //        foreach (var handymanId in allHandymen)
        //        {
        //            var availability = CalculateHandymanAvailability(handymanId, requestedSlots, startDate, totalHours, subServiceIds, hoursPerSlot);
        //            if (availability != null && availability.AvailableSlots.Count > 0)
        //                availableHandymen.Add(availability);
        //        }

        //        if (!availableHandymen.Any())
        //            return Ok(new { Success = true, Message = "No handymen available for the selected time slots.", Handymen = new List<object>() });

        //        var finalList = new List<object>();
        //        int displayId = 1;

        //        foreach (var handymanAvail in availableHandymen)
        //        {
        //            var handyman = db.Handymen.FirstOrDefault(h => h.handyman_id == handymanAvail.HandymanId);
        //            if (handyman == null) continue;

        //            var user = db.Users.FirstOrDefault(u => u.user_id == handyman.user_id);
        //            if (user == null || !user.locationlat.HasValue || !user.locationlong.HasValue)
        //                continue;

        //            double distance = CalculateDistance(customerLat, customerLng, user.locationlat.Value, user.locationlong.Value);
        //            if (handyman.radius.HasValue && distance > handyman.radius.Value)
        //                continue;

        //            var providedServices = (from hs in db.HandyManServices
        //                                    join ss in db.SubServices on hs.sub_service_id equals ss.sub_service_id
        //                                    where hs.handyman_id == handymanAvail.HandymanId &&
        //                                          hs.sub_service_id.HasValue &&
        //                                          subServiceIds.Contains(hs.sub_service_id.Value)
        //                                    select new
        //                                    {
        //                                        sub_service_id = ss.sub_service_id,
        //                                        sub_service_name = ss.sub_service_name,
        //                                        price = hs.price ?? 0
        //                                    }).ToList();

        //            if (!providedServices.Any())
        //                continue;

        //            decimal totalPrice = providedServices.Sum(s => s.price);

        //            var averageRating = (from r in db.Requests
        //                                 join rat in db.Ratings on r.req_id equals rat.req_id
        //                                 where r.handyman_id == handyman.handyman_id
        //                                 select (double?)rat.handyman_rating)
        //                                .DefaultIfEmpty(0)
        //                                .Average() ?? 0;

        //            var experienceYears = db.handyman_certification
        //                .Where(cert => cert.handyman_id == handyman.handyman_id)
        //                .Sum(cert => (int?)cert.experience_year) ?? 0;

        //            bool isFavorite = favoriteHandymanIds.Contains(handyman.handyman_id);

        //            finalList.Add(new
        //            {
        //                id = displayId,
        //                handymanUserId = handyman.user_id,
        //                handymanId = handyman.handyman_id,
        //                firstName = user.fname,
        //                lastName = user.lname,
        //                phone = user.contact_no,
        //                email = user.email,
        //                lat = user.locationlat.Value,
        //                lng = user.locationlong.Value,
        //                rating = Math.Round(averageRating, 1),
        //                experienceYears = experienceYears,
        //                distance = Math.Round(distance, 2),
        //                radius = handyman.radius ?? 0,
        //                totalPrice = totalPrice,
        //                totalDaysRequired = handymanAvail.TotalDaysRequired,
        //                scheduledDates = handymanAvail.ScheduledDates,
        //                imagePath = GetProfileImageUrl(user.userimage),
        //                providedSubservices = providedServices,
        //                providesAllServices = true,
        //                isFavorite = isFavorite,
        //                totalHoursScheduled = handymanAvail.TotalHoursScheduled
        //            });

        //            displayId++;
        //        }

        //        return Ok(new
        //        {
        //            status = "success",
        //            data = new
        //            {
        //                Handymen = finalList
        //                    .OrderBy(h => ((dynamic)h).totalDaysRequired)
        //                    .ThenBy(h => ((dynamic)h).distance)
        //                    .ThenByDescending(h => ((dynamic)h).rating)
        //                    .ToList()
        //            }
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        // returning the error for debugging — remove or log in production
        //        return InternalServerError(new Exception("Error: " + ex.Message + " | StackTrace: " + ex.StackTrace));
        //    }
        //}

        //private HandymanAvailability CalculateHandymanAvailability(
        //    string handymanId,
        //    List<RequestedSlot> requestedSlots,
        //    DateTime startDate,
        //    decimal totalHours,
        //    List<int> subServiceIds,
        //    decimal hoursPerSlot)
        //{
        //    var availableSlots = new List<AvailableSlot>();
        //    var scheduledDates = new List<DateTime>();

        //    foreach (var slot in requestedSlots)
        //    {
        //        DateTime checkDate = GetNextDateWithDayId(startDate, slot.day_id);

        //        // SHIFT RULE: If checkDate is the same day as today and the slot time has already passed => push this occurrence to next week
        //        var slotTimes = db.ScheduleSlots.FirstOrDefault(s => s.slot_id == slot.slotId);

        //        if (slotTimes != null && checkDate.Date == DateTime.Now.Date)
        //        {
        //            // Try to get slot_end time
        //            TimeSpan? parsedSlotEnd = TryParseTimeString(slotTimes.slot_end);

        //            if (parsedSlotEnd.HasValue)
        //            {
        //                DateTime slotEndDateTime = checkDate.Date.Add(parsedSlotEnd.Value);
        //                if (DateTime.Now > slotEndDateTime)
        //                {
        //                    checkDate = checkDate.AddDays(7);
        //                }
        //            }
        //            else
        //            {
        //                // Fallback: try parsing slot_start and assume a 1-hour slot if no end provided / parse fails
        //                TimeSpan? parsedSlotStart = TryParseTimeString(slotTimes.slot_start);
        //                if (parsedSlotStart.HasValue)
        //                {
        //                    DateTime estimatedSlotEnd = checkDate.Date.Add(parsedSlotStart.Value).AddHours(1); // estimate 1 hour
        //                    if (DateTime.Now > estimatedSlotEnd)
        //                    {
        //                        checkDate = checkDate.AddDays(7);
        //                    }
        //                }
        //                // else: could not parse any time; conservative approach: do NOT shift (or optionally shift — choose not to)
        //            }
        //        }

        //        string checkDateString = checkDate.ToString("yyyy-MM-dd");

        //        bool worksThisSlot = db.HandyManSchedules.Any(s =>
        //            s.handyman_id == handymanId &&
        //            s.day_id == slot.day_id &&
        //            s.slot_id == slot.slotId &&
        //            s.status == 1);

        //        if (!worksThisSlot) continue;

        //        //var matchingReqIds = (from rd in db.RequestDatas
        //        //                      join rs in db.RequestSlot on rd.request_id equals rs.request_id
        //        //                      where rd.request_date == checkDateString &&
        //        //                            rd.date_id == slot.day_id &&
        //        //                            rs.slot_id == slot.slotId
        //        //                      select rd.request_id)
        //        //                     .Distinct()
        //        //                     .ToList();

        //        //var isBooked = matchingReqIds.Any(reqId =>
        //        //{
        //        //    var req = db.Requests.FirstOrDefault(r =>
        //        //        r.req_id == reqId &&
        //        //        ((r.handyman_id ?? "").Trim()) == (handymanId ?? "").Trim() &&
        //        //        (r.status == 2 || r.status == 3 || r.status == 5));
        //        //    return req != null;
        //        //});

        //        //if (!isBooked)
        //        //{
        //        //    availableSlots.Add(new AvailableSlot
        //        //    {
        //        //        date = checkDateString,
        //        //        day_id = slot.day_id,
        //        //        slotId = slot.slotId
        //        //    });

        //        //    if (!scheduledDates.Contains(checkDate))
        //        //        scheduledDates.Add(checkDate);
        //        //}
        //    }

        //    if (!availableSlots.Any()) return null;

        //    int totalSlotsNeeded = (int)Math.Ceiling(totalHours / hoursPerSlot);

        //    var completeSchedule = new List<AvailableSlot>();
        //    var scheduledDatesList = new List<ScheduledDate>();
        //    var uniqueDates = new HashSet<DateTime>();
        //    var processedSlots = new HashSet<string>();

        //    for (int i = 0; i < totalSlotsNeeded; i++)
        //    {
        //        int slotIndex = i % availableSlots.Count;
        //        var baseSlot = availableSlots[slotIndex];
        //        int cycleNumber = i / availableSlots.Count;

        //        DateTime baseDate = DateTime.ParseExact(baseSlot.date, "yyyy-MM-dd", null);
        //        DateTime scheduleDate = baseDate.AddDays(cycleNumber * 7);
        //        string scheduleDateString = scheduleDate.ToString("yyyy-MM-dd");

        //        var slotTimes = db.ScheduleSlots.FirstOrDefault(s => s.slot_id == baseSlot.slotId);

        //        completeSchedule.Add(new AvailableSlot
        //        {
        //            date = scheduleDateString,
        //            day_id = baseSlot.day_id,
        //            slotId = baseSlot.slotId
        //        });

        //        string slotKey = $"{scheduleDateString}{baseSlot.day_id}{baseSlot.slotId}";
        //        if (!processedSlots.Contains(slotKey))
        //        {
        //            scheduledDatesList.Add(new ScheduledDate
        //            {
        //                date = scheduleDateString,
        //                day_id = baseSlot.day_id,
        //                slotId = baseSlot.slotId,
        //                Time = slotTimes != null ? $"{slotTimes.slot_start} - {slotTimes.slot_end}" : ""
        //            });
        //            processedSlots.Add(slotKey);
        //        }

        //        uniqueDates.Add(scheduleDate);
        //    }

        //    return new HandymanAvailability
        //    {
        //        HandymanId = handymanId,
        //        AvailableSlots = completeSchedule,
        //        TotalDaysRequired = uniqueDates.Count,
        //        TotalHoursScheduled = Math.Min(totalSlotsNeeded * hoursPerSlot, totalHours),
        //        ScheduledDates = scheduledDatesList
        //    };
        //}

        //// Helper - parse time string into TimeSpan? (supports multiple formats)
        //private TimeSpan? TryParseTimeString(string timeString)
        //{
        //    if (string.IsNullOrWhiteSpace(timeString))
        //        return null;

        //    timeString = timeString.Trim();

        //    // Try TimeSpan first (formats like "HH:mm:ss" or "hh:mm")
        //    if (TimeSpan.TryParse(timeString, out TimeSpan ts))
        //        return ts;

        //    // Try DateTime parse (like "2:00 PM", "14:00", etc.)
        //    if (DateTime.TryParseExact(timeString,
        //        new[] {
        //        "h\\:mm", "hh\\:mm", "h\\:mm\\:ss", "hh\\:mm\\:ss",
        //        "h:mm tt","hh:mm tt","H:mm","HH:mm","HH:mm:ss","H:mm:ss"
        //        },
        //        CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime dtExact))
        //    {
        //        return dtExact.TimeOfDay;
        //    }

        //    // Try loose DateTime parse
        //    if (DateTime.TryParse(timeString, out DateTime dtLoose))
        //        return dtLoose.TimeOfDay;

        //    return null;
        //}

        //private DateTime GetNextDateWithDayId(DateTime startDate, int dayId)
        //{
        //    int startDayOfWeek = (int)startDate.DayOfWeek;
        //    int targetDay = dayId == 1 ? 0 : dayId - 1;
        //    int daysAhead = (targetDay - startDayOfWeek + 7) % 7;
        //    // allow same day (daysAhead == 0) so startDate can be used as occurrence
        //    return startDate.AddDays(daysAhead);
        //}

        //private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        //{
        //    double R = 6371;
        //    double dLat = (lat2 - lat1) * Math.PI / 180;
        //    double dLon = (lon2 - lon1) * Math.PI / 180;
        //    double a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
        //               Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
        //               Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        //    double c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        //    return R * c;
        //}

        //// Profile image helpers
        //private string GetProfileImageUrl(string imagePath)
        //{
        //    if (string.IsNullOrEmpty(imagePath)) return null;
        //    return HttpContext.Current.Request.Url.GetLeftPart(UriPartial.Authority) + "/" + imagePath.Replace("\\", "/");
        //}

        //// Classes
        //public class RequestedSlot
        //{
        //    public int day_id { get; set; }
        //    public int slotId { get; set; }
        //}

        //public class ScheduledDate
        //{
        //    public string date { get; set; }
        //    public int day_id { get; set; }
        //    public int slotId { get; set; }
        //    public string Time { get; set; }
        //}

        //public class AvailableSlot
        //{
        //    public string date { get; set; }
        //    public int day_id { get; set; }
        //    public int slotId { get; set; }
        //}

        //public class HandymanAvailability
        //{
        //    public string HandymanId { get; set; }
        //    public List<AvailableSlot> AvailableSlots { get; set; }
        //    public int TotalDaysRequired { get; set; }
        //    public decimal TotalHoursScheduled { get; set; }
        //    public List<ScheduledDate> ScheduledDates { get; set; }
        //}


        [HttpPost]
        [Route("Customerapi/GetAvailableHandymenForContract")]
        public IHttpActionResult GetAvailableHandymenForContract([FromBody] JObject data)
        {
            try
            {
                // Capture current date/time at the start of the request
                DateTime currentDateTime = DateTime.Now;

                string customerId = data["CustomerID"].ToObject<string>();
                var subServiceIds = data["SubServiceIds"].ToObject<List<int>>();
                var serviceIds = data["ServiceIds"].ToObject<List<int>>();
                DateTime startDate = data["StartDate"].ToObject<DateTime>();
                DateTime endDate = data["EndDate"].ToObject<DateTime>();
                int totalDays = data["TotalDays"].ToObject<int>();
                double customerLat = data["lat"].ToObject<double>();
                double customerLng = data["Lng"].ToObject<double>();

                // Get IsUrgent flag from request (default to false if not provided)
                bool isUrgent = data["IsUrgent"]?.ToObject<bool>() ?? false;
                string contractType = data["ContractType"]?.ToObject<string>() ?? "Fixed";

                // Get customer's favorite handymen IDs for quick lookup
                var favoriteHandymanIds = db.FavoriteHandymen
                    .Where(f => f.customer_id == customerId)
                    .Select(f => f.handyman_id)
                    .ToList();

                // Get all handymen who provide the requested subservices
                var allHandymen = db.HandyManServices
                    .Where(x => x.sub_service_id.HasValue && subServiceIds.Contains(x.sub_service_id.Value))
                    .Select(x => x.handyman_id)
                    .Distinct()
                    .ToList();

                if (allHandymen.Count == 0)
                {
                    return Ok(new
                    {
                        Message = "No matching handymen found for the requested services.",
                        Handymen = new List<object>(),
                        CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                        CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                        RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                        RequestedEndDate = endDate.ToString("yyyy-MM-dd"),
                        IsUrgent = isUrgent,
                        BusyHandymanCount = 0,
                        PeakLevel = "Normal"
                    });
                }

                // PEAK HOURS LOGIC: Calculate busy handyman count
                var busyHandymanCount = db.Requests
                    .Where(r => allHandymen.Contains(r.handyman_id.Trim()) &&
                               (r.status.Trim().ToLower() == "schedule" ||
                                r.status.Trim().ToLower() == "ongoing"))
                    .Select(r => r.handyman_id.Trim())
                    .Distinct()
                    .Count();

                // Determine peak hours multiplier based on busy handyman count
                decimal peakHoursMultiplier = 1m;
                bool isPeakHours = false;
                string peakLevel = "Normal";

                if (busyHandymanCount >= 10)
                {
                    peakHoursMultiplier = 2m;
                    isPeakHours = true;
                    peakLevel = "High Peak";
                }
                else if (busyHandymanCount >= 5)
                {
                    peakHoursMultiplier = 1.5m;
                    isPeakHours = true;
                    peakLevel = "Medium Peak";
                }

                // Determine urgent booking multiplier
                decimal urgentMultiplier = isUrgent ? 2m : 1m;

                // Calculate combined multiplier (peak hours + urgent)
                decimal totalMultiplier = peakHoursMultiplier * urgentMultiplier;

                var availableHandymen = new List<ContractHandymanAvailability>();
                var debugInfo = new List<string>();

                // Check availability for each handyman (now includes partial availability)
                foreach (var handymanId in allHandymen)
                {
                    var availability = CheckContractAvailabilityWithDetails(
                        handymanId,
                        startDate,
                        endDate
                    );

                    // Include all handymen (both fully and partially available)
                    availableHandymen.Add(availability);
                    debugInfo.Add($"Handyman {handymanId}: Available {availability.AvailabilityPercentage}% (Conflicts: {availability.ConflictDays})");
                }

                if (availableHandymen.Count == 0)
                {
                    return Ok(new
                    {
                        Message = "No handymen found for the contract period.",
                        Handymen = new List<object>(),
                        Debug = debugInfo,
                        TotalHandymenChecked = allHandymen.Count,
                        BusyHandymanCount = busyHandymanCount,
                        IsPeakHours = isPeakHours,
                        PeakLevel = peakLevel,
                        PeakHoursMultiplier = peakHoursMultiplier,
                        IsUrgent = isUrgent,
                        UrgentMultiplier = urgentMultiplier,
                        TotalMultiplier = totalMultiplier,
                        CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                        CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                        RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                        RequestedEndDate = endDate.ToString("yyyy-MM-dd")
                    });
                }

                var finalList = new List<object>();
                int displayId = 1;
                var filteringReasons = new List<string>();
                //List<RequestedSlot> checkSlots=

                // Build the final list of available handymen
                foreach (var handymanAvail in availableHandymen)
                {
                    var handyman = db.Handymen.FirstOrDefault(h => h.handyman_id == handymanAvail.HandymanId);
                    if (handyman == null)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No handyman record found");
                        continue;
                    }

                    var user = db.Users.FirstOrDefault(u => u.user_id == handyman.user_id);
                    if (user == null)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No user record found");
                        continue;
                    }

                    if (!user.locationlat.HasValue || !user.locationlong.HasValue)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Missing location data");
                        continue;
                    }

                    double distance = CalculateDistance(customerLat, customerLng, user.locationlat.Value, user.locationlong.Value);

                    if (handyman.radius.HasValue && distance > handyman.radius.Value)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Outside radius (Distance: {distance:F2} km, Radius: {handyman.radius.Value} km)");
                        continue;
                    }

                    // ✅ STEP 1: Get base services with original prices
                    var baseProvidedServices = (from hs in db.HandyManServices
                                                join ss in db.SubServices on hs.sub_service_id equals ss.sub_service_id
                                                where hs.handyman_id == handymanAvail.HandymanId &&
                                                      hs.sub_service_id.HasValue &&
                                                      subServiceIds.Contains(hs.sub_service_id.Value)
                                                select new
                                                {
                                                    sub_id = ss.sub_service_id,
                                                    name = ss.sub_service_name,
                                                    basePricePerHour = hs.price ?? 0
                                                }).ToList();

                    if (baseProvidedServices.Count == 0)
                    {
                        filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No matching services");
                        continue;
                    }

                    // ✅ STEP 2: Apply multiplier to EACH subservice price
                    var providedServices = baseProvidedServices.Select(s => new
                    {
                        sub_id = s.sub_id,
                        name = s.name,
                        basePricePerHour = s.basePricePerHour,
                        pricePerHour = s.basePricePerHour * totalMultiplier
                    }).ToList();

                    var imageData = GetProfileImageBase64(user.userimage);
                    string profileImageBase64 = imageData.Base64Image;
                    string imageContentType = imageData.ContentType;

                    var experienceYears = GetHandymanExperienceYearsByHID(handyman.handyman_id);

                    // Check if this handyman is a favorite
                    bool isFavorite = favoriteHandymanIds.Contains(handyman.handyman_id);

                    // ✅ STEP 3: Calculate base price (without multiplier, for display)
                    decimal baseServicePrice = providedServices.Sum(s => s.basePricePerHour);
                    decimal finalServicePrice = providedServices.Sum(s => s.pricePerHour);

                    finalList.Add(new
                    {
                        id = displayId,
                        userId = handyman.user_id,
                        handymanId = handyman.handyman_id,
                        name = $"{user.fname} {user.lname}",
                        rating = handyman.rating,
                        experienceYears = experienceYears,
                        distance = Math.Round(distance, 2),
                        radius = handyman.radius ?? 0,
                        baseServicePrice = baseServicePrice,
                        finalServicePrice = finalServicePrice,
                        isPeakHoursPricing = isPeakHours,
                        peakHoursMultiplier = peakHoursMultiplier,
                        peakLevel = peakLevel,
                        isUrgent = isUrgent,
                        urgentMultiplier = urgentMultiplier,
                        totalMultiplier = totalMultiplier,
                        contractDuration = totalDays,
                        startDate = startDate.ToString("yyyy-MM-dd"),
                        endDate = endDate.ToString("yyyy-MM-dd"),
                        conflictDays = handymanAvail.ConflictDays,
                        availabilityPercentage = handymanAvail.AvailabilityPercentage,
                        isFullyAvailable = handymanAvail.IsFullyAvailable,
                        busyDates = handymanAvail.BusyDates, // NEW: Detailed busy information
                        availableDates = handymanAvail.AvailableDates, // NEW: Available dates list
                        imageContentType = imageContentType,
                        image = profileImageBase64,
                        imagePath = user.userimage,
                        // ✅ STEP 4: Include both base and final prices in subservices
                        subservices = providedServices.Select(s => new
                        {
                            sub_id = s.sub_id,
                            name = s.name,
                            basePricePerHour = s.basePricePerHour,
                            pricePerHour = s.pricePerHour
                        }).ToList(),
                        providesAllServices = true,
                        isFavorite = isFavorite,
                        contractType = contractType
                    });

                    displayId++;
                }

                return Ok(new
                {
                    CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                    CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                    RequestedStartDate = startDate.ToString("yyyy-MM-dd"),
                    RequestedEndDate = endDate.ToString("yyyy-MM-dd"),
                    ContractDuration = totalDays,

                    // Peak Hours Information
                    BusyHandymanCount = busyHandymanCount,
                    IsPeakHours = isPeakHours,
                    PeakLevel = peakLevel,
                    PeakHoursMultiplier = peakHoursMultiplier,
                    PeakHoursThreshold = "5 handymen = 1.5x, 10+ handymen = 2x",

                    // Urgent Booking Information
                    IsUrgent = isUrgent,
                    UrgentMultiplier = urgentMultiplier,
                    TotalMultiplier = totalMultiplier,

                    ReceivedCustomerID = customerId,
                    ReceivedSubServices = subServiceIds,
                    ReceivedServiceIds = serviceIds,
                    CustomerLocation = new { customerLat, customerLng },
                    TotalHandymenFound = allHandymen.Count,
                    AvailableHandymenCount = availableHandymen.Count(h => h.IsFullyAvailable),
                    PartiallyAvailableCount = availableHandymen.Count(h => !h.IsFullyAvailable && h.AvailabilityPercentage > 0),
                    FilteredHandymenCount = finalList.Count,
                    FilteringReasons = filteringReasons,
                    DebugInfo = debugInfo,
                    ContractType = contractType,
                    Handymen = finalList
                        .OrderByDescending(h => ((dynamic)h).availabilityPercentage) // Sort by availability first
                        .ThenBy(h => ((dynamic)h).conflictDays)
                        .ThenBy(h => ((dynamic)h).distance)
                        .ToList()
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // Helper class for contract availability with detailed information
        public class ContractHandymanAvailability
        {
            public string HandymanId { get; set; }
            public bool IsFullyAvailable { get; set; }
            public int ConflictDays { get; set; }
            public decimal AvailabilityPercentage { get; set; }
            public List<BusyDateInfo> BusyDates { get; set; }
            public List<string> AvailableDates { get; set; }
        }

        public class BusyDateInfo
        {
            public string Date { get; set; }
            public List<BusySlotInfo> BusySlots { get; set; }
        }

        public class BusySlotInfo
        {
            public int SlotId { get; set; }
            public string SlotTime { get; set; }
            public int DayId { get; set; }
            public string RequestStatus { get; set; }
        }

        // Enhanced availability check with detailed busy slot information
        private ContractHandymanAvailability CheckContractAvailabilityWithDetails(
            string handymanId,
            DateTime startDate,
            DateTime endDate)
        {
            var busyDates = new List<BusyDateInfo>();
            var availableDates = new List<string>();
            DateTime now = DateTime.Now;

            // Check each day in the contract period
            for (DateTime date = startDate; date <= endDate; date = date.AddDays(1))
            {
                // Skip past dates
                if (date.Date < now.Date)
                {
                    continue;
                }

                // Get all scheduled/ongoing requests for this handyman on this date
                var busySlots = (from rd in db.RequestDatas
                                 join r in db.Requests on rd.req_id equals r.req_id
                                 join slot in db.ScheduleSlots on rd.slot_id equals slot.slot_id
                                 where DbFunctions.TruncateTime(rd.service_date) == date.Date &&
                                       r.handyman_id.Trim() == handymanId.Trim() &&
                                       (r.status.Trim().ToLower() == "schedule" ||
                                        r.status.Trim().ToLower() == "ongoing")
                                 select new BusySlotInfo
                                 {
                                     SlotId = rd.slot_id,
                                     SlotTime = slot.slot_start + " - " + slot.slot_end,
                                     DayId = rd.day_id,
                                     RequestStatus = r.status
                                 }).ToList();

                if (busySlots.Any())
                {
                    busyDates.Add(new BusyDateInfo
                    {
                        Date = date.ToString("yyyy-MM-dd"),
                        BusySlots = busySlots
                    });
                }
                else
                {
                    availableDates.Add(date.ToString("yyyy-MM-dd"));
                }
            }

            int totalDays = (int)(endDate - startDate).TotalDays + 1;
            int conflictDays = busyDates.Count;
            decimal availabilityPercentage = totalDays > 0
                ? Math.Round(((decimal)(totalDays - conflictDays) / totalDays) * 100, 2)
                : 0;

            return new ContractHandymanAvailability
            {
                HandymanId = handymanId,
                IsFullyAvailable = conflictDays == 0,
                ConflictDays = conflictDays,
                AvailabilityPercentage = availabilityPercentage,
                BusyDates = busyDates,
                AvailableDates = availableDates
            };
        }
    }
}