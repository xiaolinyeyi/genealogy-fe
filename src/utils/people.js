// 有精确生日（birthday.date）的按时间升序排，没有生日的保持原顺序排在后面
export function sortByBirthday(allPeople, ids) {
    if (ids == null) {
        return ids
    }
    const dated = []
    const undated = []
    for (let i = 0; i < ids.length; i++) {
        const id = ids[i]
        const peopleInfo = allPeople[id] != null ? allPeople[id] : allPeople[id.toString()]
        let time = null
        if (peopleInfo != null && peopleInfo.birthday != null && typeof peopleInfo.birthday === "object" && peopleInfo.birthday.date) {
            const parsed = Date.parse(peopleInfo.birthday.date)
            if (!isNaN(parsed)) {
                time = parsed
            }
        }
        if (time == null) {
            undated.push(id)
        } else {
            dated.push({ id: id, time: time, index: i })
        }
    }
    dated.sort((a, b) => (a.time - b.time) || (a.index - b.index))
    return dated.map((item) => item.id).concat(undated)
}

class People {
    constructor(peopleInfo) {
        if (peopleInfo == null) {
            return null
        }
        this.metadata = peopleInfo
        this.id = peopleInfo.id
        this.genID = peopleInfo.genID
        this.name = peopleInfo.name
        this.sexDes = this.sexDes()
        this.nativePlace = peopleInfo.nativePlace
        this.birthdayDes = this.birthdayDes()
        this.deathdayDes = this.deathdayDes()
        this.educational = peopleInfo.educational
        this.lastJob = this.lastJob()
        this.lastHabitation = this.lastHabitation()
        this.extDes = this.extDes()
    }
    isFamilyOwner() {
        if (this.metadata.sex == false) {
            return false
        }
        if (this.metadata.spouses != null && this.metadata.spouses.length > 0) {
            return true
        }
        if (this.metadata.children != null && this.metadata.children.length > 0) {
            return true
        }
        return false
    }
    isDead() {
        return this.deathdayDes != undefined && this.deathdayDes != ""
    }
    sexDes() {
        return this.metadata.sex == false ? "女" : "男"
    }
    birthdayDes() {
        if (this.metadata.ext != null && this.metadata.ext["birthday"] != null) {
            return this.metadata.ext["birthday"]
        }
        if (this.metadata.birthday == null) {
            return "不详"
        } else {
            let date = new Date(this.metadata.birthday.date)
            return date.getFullYear()
        }
    }
    deathdayDes() {
        if (this.metadata.deathday != null) {
            let date = new Date(this.metadata.deathday.date)
            return date.getFullYear()
        } else if (this.metadata.ext != null && this.metadata.ext["deathday"] != null) {
            return this.metadata.ext["deathday"]
        } else if (this.metadata.birthday != null) {
            let birthYear = new Date(this.metadata.birthday.date).getFullYear()
            let year = new Date().getFullYear()
            if (year - birthYear > 100) { // 超过100，认为已经去世
                return "不详"
            }
        } else if (typeof this.birthdayDes != "number" && this.metadata.genID < 6) { // 有坑，别人的家谱就会出bug
            return "不详"
        } else {
            return ""
        }
    }
    lastPost() {
        const posts = this.metadata.posts
        if (posts == undefined) {
            return ""
        }
        return posts[posts.length - 1]
    }
    lastJob() {
        const jobs = this.metadata.jobs
        if (jobs == undefined) {
            return ""
        }
        return jobs[jobs.length - 1]
    }
    lastHabitation() {
        const habition = this.metadata.habitation
        if (habition == undefined) {
            return ""
        }
        return habition[habition.length - 1]
    }
    extDes() {
        let str = ""
        const people = this.metadata
        if (people.politicalStatus != null) {
            str = str + "【政治面貌】" + people.politicalStatus + "\n"
        }
        if (people.posts != null) {
            str = str + "【历任职务】" + people.posts.join("、") + "\n"
        }
        if (people.note != null) {
            str = str + "【备注】" + people.note + "\n"
        }
        return str
    }
    isSameFamily() {
        if (this.id == 1) {
            return true
        }
        return this.metadata.fatherID != undefined
    }
}

export default People