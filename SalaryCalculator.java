public class SalaryCalculator {
    public static void main(String[] args) {

        int[] salaries = {25000, 30000, 35000, 40000};

        int total = 0;

        for (int salary : salaries) {
            total = total + salary;
        }

        System.out.println("Total Salary: " + total);
    }
}